// Dependencies
import * as express from 'express';
import Sequelize from 'sequelize';
import NP from 'number-precision';

import { SerumMint } from '../../sequelize/models/SerumMint';
import { UserWallet } from '../../sequelize/models/UserWallet';

import { checkBetaUserOnly, checkDeployment } from '../settingService';
import { getWethBalance } from '../contracts/wethContractService';

import { AssignmentStatus } from '../../types/assignments/assignmentStatus';
import {
  estimateGasLimitForMint,
  getFusionContractAddress,
  getIsSerumMintAllowed,
  getMintLimitAmount,
  getTotalMintedAmount,
  getSerumMintPrice,
  mintSerums,
} from '../contracts/fusionContractService';
import { serumMintSchema } from '../../validation/validationSchemas';
import { Job } from 'bull';
import { log, sleep } from '../../utils';
import { TransactionPaidStatus } from '../../types/transactions/transactionPaidStatus';
import { getSuccessfulTransactionHashAndReceipt, waitUntilBiconomyReady } from '../contracts/web3Service';
import { TransactionCategory } from '../../types/transactions/transactionCategory';
import { TransactionType } from '../../types/transactions/transactionType';
import { Transaction } from '../../sequelize/models/Transaction';
import config from '../../config';

export class SerumMintService {
  static async checkSerumMint(req: express.Request, t?: Sequelize.Transaction) {
    const { id: userWalletId } = req.user as UserWallet;

    // check if deployment is in progress
    await checkDeployment();

    // check beta user enabled
    await checkBetaUserOnly(userWalletId, 'Sorry, serum mint is currently limited to beta users.');

    const numberOfPendingSerumMint = await SerumMint.count({
      where: {
        userWalletId,
        status: AssignmentStatus.Pending,
      },
    });

    if (numberOfPendingSerumMint > 0) {
      throw new Error('You currently have a serum mint transaction pending.');
    }

    const schemaResult = await serumMintSchema.validateAsync({
      ...req.body,
      ...req.params,
    });

    const { serumId, amount, gasLimit } = schemaResult;

    if (serumId !== 1) { // fusion serum only
      throw new Error('Sorry, we allowed fusion serum mint only.');
    }

    const isMintAllowed = await getIsSerumMintAllowed();

    if (!isMintAllowed) {
      throw new Error('Sorry, it\'s not allowed serum mint');
    }

    const mintedAmount = await getTotalMintedAmount(serumId);
    const mintLimit = await getMintLimitAmount(serumId);

    if (mintedAmount >= mintLimit) {
      throw new Error('Sorry, it\'s closed serum mint');
    }

    const priceOfMint = await getSerumMintPrice(serumId);
    const totalWethPrice = NP.times(priceOfMint, amount);
    const weth = await getWethBalance(userWalletId);

    if (weth < totalWethPrice) {
      throw new Error(`You have insufficient funds (${weth} WETH) to mint serum (${totalWethPrice} WETH).`);
    }

    if (gasLimit) {
      return {
        gasLimit,
      };
    }

    const mintGasLimit = await estimateGasLimitForMint(userWalletId, serumId, amount);

    return {
      gasLimit: Math.max(config.BICONOMY_CUSTOM_GAS_LIMIT, mintGasLimit),
    };
  }

  static async createSerumMint(req: express.Request, t?: Sequelize.Transaction) {
    const { id: userWalletId } = req.user;
    const {
      gasLimit,
      deadline,
      signature,
      amount,
      serumId,
    } = req.body;

    await SerumMintService.checkSerumMint(req, t);

    return SerumMint.create({
      userWalletId,
      gasLimit,
      deadline,
      signature,
      amount,
      serumId,
      txHashes: [],
      data: {
        gasLimit,
        deadline,
      },
      status: AssignmentStatus.Pending,
    }, {
      transaction: t,
    });
  }

  static async handleSerumMint(job: Job) {
    const txHashes: string[] = [];
    let transactionHash: string = null;
    let serumMint: SerumMint = null;
    let totalPriceEther: number = 0;
    let fusionContractAddress = '';

    try {
      const { serumMintId } = job.data;

      fusionContractAddress = await getFusionContractAddress();
      serumMint = await SerumMint.findByPk(serumMintId);

      if (!serumMint) {
        log.info({
          func: 'handleSerumMint',
          serumMintId,
        }, `No Serum mint record for ${serumMintId}`);

        return;
      }

      const {
        userWalletId, serumId, amount, signature, status, data,
      } = serumMint;

      log.info({
        func: 'handleSerumMint',
        serumMintId,
        userWalletId,
        serumId,
        amount,
        signature,
        data,
      }, `Start Mint Serum ${serumMintId}`);

      await job.progress(0);

      if (status !== 'pending') {
        log.warn({
          func: 'handleSerumMint',
          serumMintId,
          userWalletId,
          serumId,
          amount,
          signature,
          data,
          status,
        }, `Already Handled ${serumMintId}`);

        return;
      }

      await waitUntilBiconomyReady();

      const price = await getSerumMintPrice(serumId);
      totalPriceEther = NP.strip(NP.times(price, amount));

      let paidStatus = TransactionPaidStatus.Paid;

      await new Promise((resolve, reject) => {
        mintSerums(serumMint.id, serumId, amount, userWalletId, signature, data, {
          onTx: (txHash) => {
            transactionHash = txHash;
            txHashes.push(transactionHash);

            log.info({
              func: 'mintSerum',
              serumMintId,
              userWalletId,
              serumId,
              amount,
              signature,
              data,
              transactionHash,
              txHashes,
            }, `Mint Serums On txHash ${serumMintId}`);
          },
          onReceipt: async (receipt) => {
            log.info({
              func: 'mintSerum',
              serumMintId,
              userWalletId,
              serumId,
              amount,
              signature,
              data,
              receipt,
              transactionHash,
              txHashes,
            }, `Mint Serums On receipt ${serumMintId}`);

            resolve(receipt);
          },
          onError: async (err) => {
            await sleep(6000);
            // catch error and return undefined
            const successfulTransaction = await getSuccessfulTransactionHashAndReceipt(txHashes).catch((err2) => {
              log.error({
                func: 'mintSerum',
                serumMintId,
                userWalletId,
                serumId,
                amount,
                signature,
                data,
                transactionHash,
                txHashes,
                err: err2,
              }, `Mint Serums getSuccessfulTransactionHashAndReceipt Error For ${serumMintId}`);

              return null;
            });

            if (successfulTransaction?.txHash) {
              transactionHash = successfulTransaction.txHash;
            }

            log.error({
              func: 'mintSerum',
              serumMintId,
              userWalletId,
              serumId,
              amount,
              signature,
              data,
              transactionHash,
              txHashes,
              successfulTransaction,
              err,
            }, `Mint Serums On Error ${serumMintId}`);

            let errorMsg = err.message;

            if (successfulTransaction) {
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

      serumMint.sequelize.transaction(async (t) => {
        await serumMint.update({
          status: AssignmentStatus.Success,
          paidStatus: paidStatus,
          transactionHash,
          txHashes,
        }, { transaction: t });

        await Transaction.create({
          fromAddress: userWalletId,
          toAddress: fusionContractAddress,
          type: TransactionType.In,
          transactionHash,
          status: paidStatus,
          associatedObjectType: 'serumMint',
          associatedObjectId: `${serumMint.id}`,
          amount: totalPriceEther,
          tokenId: serumId,
          category: TransactionCategory.SerumMintFee,
        }, { transaction: t });
      });

      await job.progress(100);

      log.info({
        func: 'mintSerum',
        serumMintId,
        userWalletId,
        serumId,
        amount,
        signature,
        data,
        transactionHash,
        txHashes,
      }, `Finish Mint Serums ${serumMintId}`);
    } catch (err: any) {
      log.error({
        func: 'mintSerum',
        serumMintId: job?.data?.serumMintId,
        transactionHash,
        txHashes,
        err,
      }, 'mintSerum Error');

      if (serumMint) {
        const { userWalletId, serumId } = serumMint;
        await SerumMint.sequelize.transaction(async (t) => {
          const errorMsg = err.message;

          await serumMint.update({
            status: AssignmentStatus.Error,
            paidStatus: TransactionPaidStatus.Error,
            transactionHash,
            txHashes,
            error: {
              message: errorMsg,
            },
          }, { transaction: t });

          await Transaction.create({
            fromAddress: userWalletId,
            toAddress: fusionContractAddress,
            type: TransactionType.In,
            transactionHash,
            status: TransactionPaidStatus.Error,
            associatedObjectType: 'serumMint',
            associatedObjectId: `${serumMint.id}`,
            amount: totalPriceEther,
            tokenId: serumId,
            category: TransactionCategory.SerumMintFee,
          }, { transaction: t });
        });
      }

      await job.log(`mintSerum Error ${err}`);
    }
  }
}
