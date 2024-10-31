import Web3 from 'web3';
import * as sigUtil from '@metamask/eth-sig-util';

import config from '../../config';
import {
  buildForwardTxRequest,
  executeMetaTransaction,
  getBatchNonce,
  getBawkEscrowContract,
  getDomainSeperator,
  createCoupon,
  generateHashBuffer,
  getAdminSignerAddress,
  getPolygonWeb3,
  getGasPrice,
  getDataToSignForEIP712,
} from './web3Service';
import { sleep, log } from '../../utils';
import { isErrorRequireRetry, isErrorRequireSameSignature } from '../../utils/error';
import { BawkStakingAssignment } from '../../sequelize/models/BawkStakingAssignment';
import { redisLock } from '../redisLock';
import { BawkStakingType } from '../../types/bawk-staking';
import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { CoinPresaleAssignment } from '../../sequelize/models/CoinPresaleAssignment';

export class BawkEscrowContractService {
  private static instance: BawkEscrowContractService;

  constructor() { }

  static getInstance() {
    if (!BawkEscrowContractService.instance) {
      BawkEscrowContractService.instance = new BawkEscrowContractService();
    }

    return BawkEscrowContractService.instance;
  }

  async getContract() {
    return getBawkEscrowContract();
  }

  async processBawkStaking(
    bawkStakingAssignment: BawkStakingAssignment,
    {
      onTx, onReceipt, onError,
    }: {
      onTx: (txHash: string) => void, onReceipt: (receipt: any) => void, onError: (err: any) => void,
    },
    attempts = 1,
  ) {
    const {
      userWalletId,
      bawkStakingCompanyId,
      amount,
      type,
      signature,
      data,
    } = bawkStakingAssignment;

    try {
      const { deadline, gasLimit, coupon } = data;

      const contract = await this.getContract();

      await redisLock([`${config.lock.bawkStaking}/${userWalletId}`], 2 * 60 * 1000, async () => {
        const amountWei = Web3.utils.toWei(amount.toString(), 'ether');
        let functionSignature: string = null;

        if (type === BawkStakingType.Stake) {
          functionSignature = contract.methods.stakeEscrow(bawkStakingCompanyId - 1, amountWei, coupon).encodeABI();
        } else if (type === BawkStakingType.Unstake) {
          functionSignature = contract.methods.unstakeEscrow(bawkStakingCompanyId - 1, amountWei, coupon).encodeABI();
        } else if (type === BawkStakingType.ClaimBawk) {
          functionSignature = contract.methods.claim().encodeABI();
        }

        // const batchId = await biconomyForwarderContract.methods.getBatch(userWalletId);
        const batchId = 0;
        const batchNonce = await getBatchNonce(userWalletId, batchId);

        const forwardTxRequest = buildForwardTxRequest({
          from: userWalletId,
          to: contract.options.address,
          gasLimit,
          batchId,
          batchNonce,
          data: functionSignature,
          deadline,
        });

        const domainSeparator = getDomainSeperator();

        const biconomyApiId = type === BawkStakingType.Stake ? config.BICONOMY_BAWK_ESCROW_STAKE_API_ID : config.BICONOMY_BAWK_ESCROW_UNSTAKE_API_ID;
        const receipt = await executeMetaTransaction(
          biconomyApiId,
          contract,
          userWalletId,
          forwardTxRequest,
          signature,
          domainSeparator,
          { onTx },
          gasLimit,
        );

        if (!Number(receipt.status)) {
          log.error({
            func: `${BawkEscrowContractService.name}/${this.processBawkStaking.name}`,
            userWalletId,
            bawkStakingCompanyId,
            amount,
            type,
            signature,
            data,
            receipt,
          }, 'Process Bawk Escrow Staking Error');

          throw new Error('Sorry, transaction status was not successful. Please try again.');
        }

        if (typeof onReceipt === 'function') {
          onReceipt(receipt);
        }

        // grab the lock for one more second to prevent 'Signer and signature do not match' error
        // when having multiple transactions at the same time or nearly at the same time
        await sleep(1000);
      });
    } catch (err: any) {
      log.error({
        func: `${BawkEscrowContractService.name}/${this.processBawkStaking.name}`,
        userWalletId,
        bawkStakingCompanyId,
        amount,
        type,
        signature,
        data,
        err,
      }, 'Process Bawk Escrow Staking Error');

      if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
        log.warn({
          func: 'enter',
          userWalletId,
          bawkStakingCompanyId,
          amount,
          type,
          signature,
          data,
        }, 'Retry Process Bawk Escrow Staking With The Same Signature');

        await sleep(6000);

        await this.processBawkStaking(
          bawkStakingAssignment,
          { onTx, onReceipt, onError },
          attempts + 1,
        );

        return;
      }

      if (typeof onError === 'function') {
        onError(err);
      }
    }
  }

  async getTotalEscrowedAccountBalance(userWalletId: string) {
    const contract = await this.getContract();

    const getTotalEscrowedAccountBalanceFunc = async () => contract.methods.totalEscrowedAccountBalance(userWalletId).call();
    const { result } = await exponentialBackOff(getTotalEscrowedAccountBalanceFunc);

    return Number(Web3.utils.fromWei(result.toString(), 'ether'));
  }

  async appendEscrowEntry(userWalletId: string, amount: string) {
    const admin = getAdminSignerAddress();
    const web3 = getPolygonWeb3();

    const amountWei = web3.utils.toWei(amount, 'ether');
    const contract = await this.getContract();
    const gasPrice = await getGasPrice(web3);

    console.log(amountWei);
    const appendEscrowEntryFunc = contract.methods.appendEscrowEntry(userWalletId, amountWei);

    const nonce = await web3.eth.getTransactionCount(admin.publicAddress);

    const data = appendEscrowEntryFunc.encodeABI();

    const tx = {
      from: admin.publicAddress,
      to: contract.options.address,
      nonce,
      gas: Web3.utils.toHex(config.BICONOMY_CUSTOM_GAS_LIMIT),
      gasPrice: Web3.utils.toHex(gasPrice),
      value: '0x0',
      data,
    };

    const receipt = await web3.eth
      .sendTransaction(tx)
      .once('transactionHash', (txhash) => {
        console.log(`Transaction hash: ${txhash}`);
      });

    return receipt.transactionHash;
  }

  generateCoupon(userWalletId: string, cid: number, amount: number) {
    try {
      const amountWei = Web3.utils.toWei(amount.toString(), 'ether');
      const hashBuffer = generateHashBuffer(
        ['address', 'uint256', 'uint256'],
        [userWalletId, cid, amountWei],
      );
      const { privateAddress: adminSignerPrivateAddress } = getAdminSignerAddress();
      const signerPvtKey = Buffer.from(adminSignerPrivateAddress, 'hex');
      const coupon = createCoupon(hashBuffer, signerPvtKey);

      log.info({
        func: `${BawkEscrowContractService.name}/${this.generateCoupon.name}`,
        userWalletId,
        cid,
        amount,
        hashBuffer,
        coupon,
      }, 'Generate Coupon');

      return coupon;
    } catch (err) {
      log.error({
        func: `${BawkEscrowContractService.name}/${this.generateCoupon.name}`,
        userWalletId,
        cid,
        amount,
        err,
      }, 'Generate Coupon Error');

      throw err;
    }
  }

  async appendEscrowEntryByAdmin(
    coinPresaleAssignment: CoinPresaleAssignment,
    {
      onTx, onReceipt, onError,
    }: {
      onTx: (txHash: string) => void, onReceipt: (receipt: any, attempts?: number) => void, onError: (err: any, attempts?: number) => void,
    },
    attempts = 1,
  ) {
    try {
      const contract = await this.getContract();
      const {
        privateAddress: adminSignerPrivateAddress,
        publicAddress: adminSignerPublicAddress,
      } = getAdminSignerAddress();

      const { userWalletId, tokensBought } = coinPresaleAssignment;
      const amountWei = Web3.utils.toWei(tokensBought.toString(), 'ether');

      const functionSignature = contract.methods
        .appendEscrowEntry(userWalletId, amountWei)
        .encodeABI();

      // const batchId = await biconomyForwarderContract.methods.getBatch(userWalletId);
      const batchId = 0;
      const batchNonce = await getBatchNonce(adminSignerPublicAddress, batchId);

      const forwardTxRequest = buildForwardTxRequest({
        from: adminSignerPublicAddress,
        to: contract.options.address,
        gasLimit: config.BICONOMY_CUSTOM_GAS_LIMIT,
        batchId,
        batchNonce,
        data: functionSignature,
        deadline: null,
      });
      const dataToSign = getDataToSignForEIP712(forwardTxRequest);

      const signature = sigUtil.signTypedData({
        privateKey: Buffer.from(adminSignerPrivateAddress.replace('0x', ''), 'hex'),
        data: dataToSign as any,
        version: sigUtil.SignTypedDataVersion.V4,
      });

      const domainSeparator = getDomainSeperator();

      const receipt = await executeMetaTransaction(
        config.BICONOMY_BAWK_ESCROW_APPEND_API_ID,
        contract,
        adminSignerPublicAddress,
        forwardTxRequest,
        signature,
        domainSeparator,
        { onTx },
        config.BICONOMY_CUSTOM_GAS_LIMIT,
      );

      if (!Number(receipt.status)) {
        log.error({
          func: this.appendEscrowEntryByAdmin.name,
          userWalletId,
          tokensBought,
          receipt,
        }, `Append Escrow Entry Error With Receipt Status - ${receipt.status}`);

        // so that it can be retried with new signature on the below catch
        throw new Error('Sorry, transaction status was not successful. Please try again.');
      }

      if (typeof onReceipt === 'function') {
        onReceipt(receipt, attempts);
      }
    } catch (err: any) {
      if (isErrorRequireRetry(err.message) && attempts < config.NUMBER_OF_PAYOUT_RETRIES) {
        log.warn({
          func: this.appendEscrowEntryByAdmin.name,
          userWalletId: coinPresaleAssignment.userWalletId,
          tokensBought: coinPresaleAssignment.tokensBought,
        }, `Retry Start For ${coinPresaleAssignment.userWalletId}`);

        await sleep(6000);

        await this.appendEscrowEntryByAdmin(coinPresaleAssignment, { onTx, onReceipt, onError }, attempts + 1);
        return;
      }

      if (typeof onError === 'function') {
        onError(err, attempts);
      }
    }
  }
}
