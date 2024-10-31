import * as sigUtil from '@metamask/eth-sig-util';
import * as moment from 'moment-timezone';
import Web3 from 'web3';

import config from '../../config';
import {
  buildForwardTxRequest,
  executeMetaTransaction,
  getAdminSignerAddress,
  getBatchNonce,
  getBawkStakingContract,
  getDataToSignForEIP712,
  getDomainSeperator,
  getMultiCallProvider,
  createCoupon,
  generateHashBuffer,
} from './web3Service';
import { sleep, log } from '../../utils';
import { isErrorRequireRetry, isErrorRequireSameSignature } from '../../utils/error';
import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { BawkStakingAssignment } from '../../sequelize/models/BawkStakingAssignment';
import { redisLock } from '../redisLock';
import { BawkStakingType } from '../../types/bawk-staking';

export class BawkStakingContractService {
  private static instance: BawkStakingContractService;

  constructor() {}

  static getInstance() {
    if (!BawkStakingContractService.instance) {
      BawkStakingContractService.instance = new BawkStakingContractService();
    }

    return BawkStakingContractService.instance;
  }

  async getContract() {
    return getBawkStakingContract();
  }

  async start(
    startTimestamp: number,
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

      const functionSignature = contract.methods
        .start(startTimestamp)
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
        config.BICONOMY_BAWK_STAKING_START_API_ID,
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
          func: this.start.name,
          startTimestamp,
          receipt,
        }, `Start For ${moment.unix(startTimestamp).format('YYYY-MM-DD HH:mm:ss')}`);

        // so that it can be retried with new signature on the below catch
        throw new Error('Sorry, transaction status was not successful. Please try again.');
      }

      if (typeof onReceipt === 'function') {
        onReceipt(receipt, attempts);
      }
    } catch (err: any) {
      if (isErrorRequireRetry(err.message) && attempts < config.NUMBER_OF_PAYOUT_RETRIES) {
        log.warn({
          func: this.start.name,
          startTimestamp,
        }, `Retry Start For ${moment.unix(startTimestamp).format('YYYY-MM-DD HH:mm:ss')}`);

        await sleep(6000);

        await this.start(startTimestamp, { onTx, onReceipt, onError }, attempts + 1);
        return;
      }

      if (typeof onError === 'function') {
        onError(err, attempts);
      }
    }
  }

  async getStartTs() {
    const contract = await this.getContract();

    const func = async () => contract.methods.startTs().call();
    const { result } = await exponentialBackOff(func);

    return Number(result);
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
      epoch,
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
          functionSignature = contract.methods.stake(bawkStakingCompanyId - 1, amountWei, coupon).encodeABI();
        } else if (type === BawkStakingType.Unstake) {
          functionSignature = contract.methods.unstake(bawkStakingCompanyId - 1, amountWei, coupon).encodeABI();
        } else if (type === BawkStakingType.ClaimJewel) {
          functionSignature = contract.methods.claimRewardsFromCompanyByEpoch(bawkStakingCompanyId - 1, epoch, coupon).encodeABI();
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

        let biconomyApiId = config.BICONOMY_BAWK_STAKING_STAKE_API_ID;
        if (type === BawkStakingType.Unstake) {
          biconomyApiId = config.BICONOMY_BAWK_STAKING_UNSTAKE_API_ID;
        } else if (type === BawkStakingType.ClaimJewel) {
          biconomyApiId = config.BICONOMY_BAWK_STAKING_CLAIM_API_ID;
        }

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
            func: `${BawkStakingContractService.name}/${this.processBawkStaking.name}`,
            userWalletId,
            bawkStakingCompanyId,
            amount,
            type,
            signature,
            data,
            receipt,
          }, 'Process Bawk Staking Error');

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
        func: `${BawkStakingContractService.name}/${this.processBawkStaking.name}`,
        userWalletId,
        bawkStakingCompanyId,
        amount,
        type,
        signature,
        data,
        err,
      }, 'Process Bawk Staking Error');

      if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
        log.warn({
          func: `${BawkStakingContractService.name}/${this.processBawkStaking.name}`,
          userWalletId,
          bawkStakingCompanyId,
          amount,
          type,
          signature,
          data,
        }, 'Retry Process Bawk Staking With The Same Signature');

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

  async getBalancesForEpoch(userWalletId: string, cid: number, epoch: number) {
    const contract = await this.getContract();

    const func = async () => contract.methods.balancesForEpoch(userWalletId, cid, epoch).call();
    const { result } = await exponentialBackOff(func);

    return Number(Web3.utils.fromWei(result.toString(), 'ether'));
  }

  async getTotalEpochStakedAmountByCid(cid: number, epoch: number) {
    const contract = await this.getContract();

    const func = async () => contract.methods.totalEpochStakedAmountByCid(cid, epoch).call();
    const { result } = await exponentialBackOff(func);

    return Number(Web3.utils.fromWei(result.toString(), 'ether'));
  }

  async calculateRewards(userWalletId: string, cid: number, epoch: number) {
    const contract = await this.getContract();

    const func = async () => contract.methods.calculateRewards(userWalletId, cid, epoch).call();
    const { result } = await exponentialBackOff(func);

    return Number(Web3.utils.fromWei(result.toString(), 'ether'));
  }

  async getEarningJewels(epoch: number, cid: number) {
    const contract = await this.getContract();

    const func = async () => contract.methods.earningJewels(epoch, cid).call();
    const { result } = await exponentialBackOff(func);

    return Number(Web3.utils.fromWei(result.toString(), 'ether'));
  }

  async calculateRewardsForEpoches(userWalletId: string, cid: number, epoches: number[]): Promise<{
    epoch: number;
    amounts: number;
  }[]> {
    if (epoches.length === 0) {
      return [];
    }

    const contract = await this.getContract();

    const calculateRewardsByEpoches: any[] = [];
    for (const epoch of epoches) {
      calculateRewardsByEpoches.push(contract.methods.calculateRewards(userWalletId, cid, epoch));
    }

    const multiCallProvider = getMultiCallProvider();

    const func = async () => multiCallProvider.aggregate(calculateRewardsByEpoches);
    const { result: rewards } = await exponentialBackOff(
      func,
    );

    return rewards.map((reward: string, i: number) => ({
      epoch: epoches[i],
      amounts: Number(Web3.utils.fromWei(reward.toString(), 'ether')),
    }));
  }

  async getBalanceOfByCompanyId(userWalletId: string, cid: number) {
    const contract = await this.getContract();

    const getBalanceOfByCompanyIdFunc = async () => contract.methods.getBalanceOfByCompanyId(userWalletId, cid).call();
    const { result } = await exponentialBackOff(getBalanceOfByCompanyIdFunc);

    return Number(Web3.utils.fromWei(result.toString(), 'ether'));
  }

  async getEscrowedBalanceOfByCompanyId(userWalletId: string, cid: number) {
    const contract = await this.getContract();

    const getEscrowedBalanceOfByCompanyIdFunc = async () => contract.methods.getEscrowedBalanceOfByCompanyId(userWalletId, cid).call();
    const { result } = await exponentialBackOff(getEscrowedBalanceOfByCompanyIdFunc);

    return Number(Web3.utils.fromWei(result.toString(), 'ether'));
  }

  async getNonEscrowedBalanceOfByCompanyId(userWalletId: string, cid: number) {
    const contract = await this.getContract();

    const getNonEscrowedBalanceOfByCompanyIdFunc = async () => contract.methods.getNonEscrowedBalanceOfByCompanyId(userWalletId, cid).call();
    const { result } = await exponentialBackOff(getNonEscrowedBalanceOfByCompanyIdFunc);

    return Number(Web3.utils.fromWei(result.toString(), 'ether'));
  }

  generateCoupon(userWalletId: string, cid: number, amount: number | null, epoch: number = null) {
    try {
      const thirdArg = amount ? Web3.utils.toWei(amount.toString(), 'ether') : epoch;
      const hashBuffer = generateHashBuffer(
        ['address', 'uint256', 'uint256'],
        [userWalletId, cid, thirdArg],
      );
      const { privateAddress: adminSignerPrivateAddress } = getAdminSignerAddress();
      const signerPvtKey = Buffer.from(adminSignerPrivateAddress, 'hex');
      const coupon = createCoupon(hashBuffer, signerPvtKey);

      log.info({
        func: `${BawkStakingContractService.name}/${this.generateCoupon.name}`,
        userWalletId,
        cid,
        amount,
        epoch,
        hashBuffer,
        coupon,
      }, 'Generate Coupon');

      return coupon;
    } catch (err) {
      log.error({
        func: `${BawkStakingContractService.name}/${this.generateCoupon.name}`,
        userWalletId,
        cid,
        amount,
        epoch,
        err,
      }, 'Generate Coupon Error');

      throw err;
    }
  }
}
