import NP from 'number-precision';
import { Job } from 'bull';

import config from '../../config';
import { subscribeAlchemyETH } from '../contracts/alchemyService';
import { log, sleep } from '../../utils';
import { COIN_PRESALE_CONTRACT } from '../../abi/coinPresaleContract';
import { UserWallet } from '../../sequelize/models/UserWallet';
import { CoinPresaleCurrency } from '../../types/bawk-staking';
import { createUserWallet } from '../userWalletService';
import { CoinPresaleAssignment } from '../../sequelize/models/CoinPresaleAssignment';
import * as settingsService from '../settingService';
import { AssignmentStatus } from '../../types/assignments/assignmentStatus';
import { TransactionPaidStatus } from '../../types/transactions/transactionPaidStatus';
import { BawkEscrowContractService } from '../contracts/bawk-escrow-contract.service';
import { getSuccessfulTransactionHashAndReceipt } from '../contracts/web3Service';
import { Transaction } from '../../sequelize/models/Transaction';
import { BAWK_ESCROW_CONTRACT } from '../../abi/bawkEscrowContract';
import { TransactionType } from '../../types/transactions/transactionType';
import { TransactionCategory } from '../../types/transactions/transactionCategory';
import { getEthWeb3 } from '../contracts/web3Service';

export class CoinPresaleService {
  private static instance: CoinPresaleService;

  constructor(private bawkEscrowContractService: BawkEscrowContractService) {}

  static getInstance() {
    if (!CoinPresaleService.instance) {
      CoinPresaleService.instance = new CoinPresaleService(
        BawkEscrowContractService.getInstance(),
      );
    }

    return CoinPresaleService.instance;
  }

  static async createAssignment(assignment: Partial<CoinPresaleAssignment>) {
    const {
      userWalletId,
      tokensBought,
      currency,
      amountPaid,
      timestamp,
      eventTransactionHash,
    } = assignment;

    if (!userWalletId || !tokensBought) {
      return;
    }

    await UserWallet.sequelize.transaction(async (t) => {
      const userWallet = await UserWallet.findByPk(userWalletId);
      if (!userWallet) {
        await createUserWallet(userWalletId, t);
      }

      return CoinPresaleAssignment.create({
        userWalletId,
        tokensBought,
        currency,
        amountPaid,
        timestamp,
        eventTransactionHash,
      }, {
        transaction: t,
      });
    });
  }

  static parseLog(data: string, topics: string[]) {
    const result = getEthWeb3().eth.abi.decodeLog([
      {
        type: 'uint256',
        name: 'amountPaid',
      },
      {
        type: 'uint256',
        name: 'timestamp',
      },
      {
        type: 'address',
        name: 'user',
        indexed: true,
      },
      {
        type: 'uint256',
        name: 'tokensBought',
        indexed: true,
      },
      {
        type: 'uint8',
        name: 'curr',
        indexed: true,
      },
    ], data, topics.slice(1));

    const currency = Number(result.curr);
    const unit = currency === CoinPresaleCurrency.ETH ? 1e18 : 1e6;
    const amountPaid = NP.strip(Number(result.amountPaid) / unit);

    return {
      amountPaid,
      timestamp: Number(result.timestamp),
      userWalletId: result.user,
      tokensBought: Number(result.tokensBought),
      currency,
    };
  }

  static subscribeCoinPresaleLogs() {
    subscribeAlchemyETH({
      address: COIN_PRESALE_CONTRACT.address,
      topics: [
        COIN_PRESALE_CONTRACT.COIN_PRESALE_TOKENS_BOUGHT_TOPIC,
      ],
    }, async (logData: any) => {
      try {
        const { topics, transactionHash, data } = logData;
        const {
          userWalletId,
          tokensBought,
          currency,
          amountPaid,
          timestamp,
        } = CoinPresaleService.parseLog(data, topics);

        log.info({
          func: CoinPresaleService.subscribeCoinPresaleLogs.name,
          logData,
          userWalletId,
          tokensBought,
          currency,
          amountPaid,
          timestamp,
        }, 'Subscribe Coin Presale Logs Start');

        await CoinPresaleService.createAssignment({
          userWalletId,
          tokensBought,
          currency,
          amountPaid,
          timestamp,
          eventTransactionHash: transactionHash,
        });

        log.info({
          func: CoinPresaleService.subscribeCoinPresaleLogs.name,
          logData,
          userWalletId,
          tokensBought,
          currency,
          amountPaid,
          timestamp,
        }, 'Subscribe Coin Presale Logs End');
      } catch (err) {
        log.error({
          func: CoinPresaleService.subscribeCoinPresaleLogs.name,
          logData,
          err,
        }, 'Subscribe Coin Presale Logs Error');
      }
    });
  }

  async handleCoinPresaleAdminJobs(job: Job) {
    // handle all contract calls done by admin wallet in a single place, otherwise it will get the 'signer and signature mismatch' error
    try {
      await job.progress(0);

      const isDeployingSetting = await settingsService.isDeploying();
      if (isDeployingSetting) {
        await job.progress(100);
        await job.log('Deployment In Progress, Postpone handleCoinPresaleAdminJobs');

        log.info({
          func: this.handleCoinPresaleAdminJobs.name,
        }, 'Deployment In Progress, Postpone handleCoinPresaleAdminJobs');

        return;
      }

      const isCoinPresaleEnabled = await settingsService.isCoinPresaleEnabled();
      if (!isCoinPresaleEnabled) {
        await job.progress(100);
        await job.log('Coin Presale Disabled, Postpone handleCoinPresaleAdminJobs');

        log.info({
          func: this.handleCoinPresaleAdminJobs.name,
        }, 'Coin Presale Disabled, Postpone handleCoinPresaleAdminJobs');

        return;
      }

      await this.processCoinPresaleAssignments(job);
    } catch (err) {
      log.error({
        func: this.handleCoinPresaleAdminJobs.name,
        err,
      }, 'handleCoinPresaleAdminJobs Error');

      await job.log(`handleCoinPresaleAdminJobs Error ${err}`);

      throw err;
    }
  }

  async isContractAppendSuccess(userWalletId: string, previousBalance: number) {
    const balance = await this.bawkEscrowContractService.getTotalEscrowedAccountBalance(userWalletId);
    return balance > previousBalance;
  }

  async afterProcessCoinPresaleAssignment(coinPresaleAssignment: CoinPresaleAssignment, {
    assignmentStatus,
    paidStatus,
    transactionHash,
    txHashes,
    err,
  }: {
    assignmentStatus: AssignmentStatus,
    paidStatus: TransactionPaidStatus;
    transactionHash: string;
    txHashes: string[];
    err?: any;
  }) {
    const {
      id: coinPresaleAssignmentId,
      userWalletId,
      tokensBought,
    } = coinPresaleAssignment;

    await CoinPresaleAssignment.sequelize.transaction(async (t) => {
      await coinPresaleAssignment.update({
        status: assignmentStatus,
        transactionHash,
        txHashes,
        error: err ? { message: err.message } : null,
      }, { transaction: t });

      await Transaction.create({
        fromAddress: BAWK_ESCROW_CONTRACT.address,
        toAddress: userWalletId,
        type: TransactionType.Out,
        transactionHash,
        status: paidStatus,
        associatedObjectType: 'coin-presale',
        associatedObjectId: `${coinPresaleAssignmentId}`,
        amount: tokensBought,
        category: TransactionCategory.CoinPresale,
      }, { transaction: t });
    });
  }

  private async processCoinPresaleAssignments(job: Job) {
    try {
      await job.progress(0);

      const coinPresaleAssignments = await CoinPresaleAssignment.findAll({
        where: {
          status: AssignmentStatus.Pending,
        },
        order: [['id', 'ASC']],
        limit: config.RACE_SYNC_LIMIT,
      });

      const jobData = {
        coinPresaleAssignmentIds: coinPresaleAssignments.map((assignment) => assignment.id),
      };
      await job.update(jobData);

      if (!coinPresaleAssignments.length) {
        await job.progress(100);

        return;
      }

      log.info({
        func: this.processCoinPresaleAssignments.name,
        coinPresaleAssignmentIds: jobData.coinPresaleAssignmentIds,
      }, `Start Process ${jobData.coinPresaleAssignmentIds.length} Coin Presale Assignments`);

      for (let i = 0; i < coinPresaleAssignments.length; i += 1) {
        const coinPresaleAssignment = coinPresaleAssignments[i];
        const {
          id: coinPresaleAssignmentId,
          userWalletId,
          tokensBought,
          currency,
          amountPaid,
          timestamp,
          eventTransactionHash,
        } = coinPresaleAssignment;

        log.info({
          func: this.processCoinPresaleAssignments.name,
          coinPresaleAssignmentId,
          userWalletId,
          tokensBought,
          currency,
          amountPaid,
          timestamp,
          eventTransactionHash,
        }, `Start Processing Coin Presale Assignment For ${userWalletId}`);

        const txHashes: string[] = [];
        let transactionHash: string = null;

        try {
          const previousBalance = await this.bawkEscrowContractService.getTotalEscrowedAccountBalance(userWalletId);
          let paidStatus = TransactionPaidStatus.Paid;

          await new Promise((resolve, reject) => {
            this.bawkEscrowContractService.appendEscrowEntryByAdmin(coinPresaleAssignment, {
              onTx: (txHash) => {
                transactionHash = txHash;
                txHashes.push(transactionHash);

                log.info({
                  func: this.processCoinPresaleAssignments.name,
                  coinPresaleAssignmentId,
                  userWalletId,
                  tokensBought,
                  currency,
                  amountPaid,
                  timestamp,
                  eventTransactionHash,
                  transactionHash,
                  txHashes,
                }, 'Process Coin Presale Assignments On txHash');
              },
              onReceipt: async (receipt) => {
                log.info({
                  func: this.processCoinPresaleAssignments.name,
                  coinPresaleAssignmentId,
                  userWalletId,
                  tokensBought,
                  currency,
                  amountPaid,
                  timestamp,
                  eventTransactionHash,
                  transactionHash,
                  txHashes,
                  receipt,
                }, 'Process Coin Presale Assignments On receipt');

                resolve(receipt);
              },
              onError: async (err) => {
                await sleep(6000);
                // catch error and return undefined
                const successfulTransaction = await getSuccessfulTransactionHashAndReceipt(txHashes).catch((err2) => {
                  log.error({
                    func: this.processCoinPresaleAssignments.name,
                    coinPresaleAssignmentId,
                    userWalletId,
                    tokensBought,
                    currency,
                    amountPaid,
                    timestamp,
                    eventTransactionHash,
                    transactionHash,
                    txHashes,
                    err: err2,
                  }, 'Process Coin Presale Assignments getSuccessfulTransactionHashAndReceipt Error');

                  return null;
                });
                if (successfulTransaction?.txHash) {
                  transactionHash = successfulTransaction.txHash;
                }

                // catch error and return undefined
                const isContractSuccess = await this.isContractAppendSuccess(userWalletId, previousBalance).catch((err2) => {
                  log.error({
                    func: this.processCoinPresaleAssignments.name,
                    coinPresaleAssignmentId,
                    userWalletId,
                    tokensBought,
                    currency,
                    amountPaid,
                    timestamp,
                    eventTransactionHash,
                    transactionHash,
                    txHashes,
                    previousBalance,
                    err: err2,
                  }, 'Process Coin Presale Assignments isContractAppendSuccess Error');
                });

                log.error({
                  func: this.processCoinPresaleAssignments.name,
                  coinPresaleAssignmentId,
                  userWalletId,
                  tokensBought,
                  currency,
                  amountPaid,
                  timestamp,
                  eventTransactionHash,
                  transactionHash,
                  txHashes,
                  previousBalance,
                  successfulTransaction,
                  isContractSuccess,
                  err,
                }, 'Process Coin Presale Assignments On Error');

                let errorMsg = err.message;

                if (isContractSuccess || successfulTransaction) {
                  // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
                  // sometimes the previous transaction is mined while we are generating new one
                  // so new one fails with the `Signer and signature do not match` error
                  // in that case, we have to mark the transaction as completed because it's actually a successful transaction
                  paidStatus = TransactionPaidStatus.Paid;

                  resolve(successfulTransaction?.receipt);
                  return;
                } if (errorMsg?.includes('Transaction was not mined within')) {
                  paidStatus = TransactionPaidStatus.Postponed;

                  resolve(null);
                  return;
                }

                if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
                  errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
                }

                reject(new Error(errorMsg));
              },
            });
          });

          await this.afterProcessCoinPresaleAssignment(coinPresaleAssignment, {
            assignmentStatus: AssignmentStatus.Success,
            paidStatus,
            transactionHash,
            txHashes,
          });

          await job.progress(100);

          log.info({
            func: this.processCoinPresaleAssignments.name,
            coinPresaleAssignmentId,
            userWalletId,
            tokensBought,
            currency,
            amountPaid,
            timestamp,
            eventTransactionHash,
            transactionHash,
            txHashes,
          }, 'End Process Coin Presale Assignments');
        } catch (err) {
          log.error({
            func: this.processCoinPresaleAssignments.name,
            coinPresaleAssignmentId,
            userWalletId,
            tokensBought,
            currency,
            amountPaid,
            timestamp,
            eventTransactionHash,
            transactionHash,
            txHashes,
            err,
          }, 'Process Coin Presale Assignments Error');

          await this.afterProcessCoinPresaleAssignment(coinPresaleAssignment, {
            assignmentStatus: AssignmentStatus.Error,
            paidStatus: TransactionPaidStatus.Error,
            transactionHash,
            txHashes,
            err,
          });

          await job.log(`Process Coin Presale Assignments Error ${err}`);
        }

        // add some delay between admin contract calls to overcome alchemy rate limit
        await sleep(6000);
      }

      log.info({
        func: this.processCoinPresaleAssignments.name,
        coinPresaleAssignmentIds: jobData.coinPresaleAssignmentIds,
      }, `Finish Process ${jobData.coinPresaleAssignmentIds.length} Coin Presale Assignments`);
    } catch (err) {
      log.error({
        func: this.processCoinPresaleAssignments.name,
        err,
      }, 'Process Coin Presale Assignments Error');

      await job.log(`Process Coin Presale Assignments Error ${err}`);
    }
  }
}
