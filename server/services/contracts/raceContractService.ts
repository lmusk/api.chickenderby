import Web3 from 'web3';
import * as sigUtil from '@metamask/eth-sig-util';

import config from '../../config';

import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { isErrorRequireSameSignature, isErrorRequireRetry } from '../../utils/error';
import { sleep, log } from '../../utils';
import { redisLock } from '../redisLock';
import {
  getBatchNonce,
  buildForwardTxRequest,
  getDataToSignForEIP712,
  getDomainSeperator,
  executeMetaTransaction,
  getAdminSignerAddress,
  getRaceContract,
  generateHashBuffer,
  createCoupon,
} from './web3Service';
import { Race } from '../../sequelize/models/Race';

export const getRaceContractAddress = async () => {
  const raceContract = await getRaceContract();
  return raceContract.options.address;
};

export const getRaceContractRaceInfo = async (raceId: number) => {
  const raceContract = await getRaceContract();

  const racesFunc = async () => raceContract.methods.races(raceId).call();
  const { result: raceInfo } = await exponentialBackOff(racesFunc);

  return raceInfo;
};

export const getRaceContractChickenIds = async (raceId: number) => {
  const raceContract = await getRaceContract();

  const getChickenIdsFunc = async () => raceContract.methods.getChickenIds(raceId).call();
  const { result: chickenIds } = await exponentialBackOff(getChickenIdsFunc);

  return chickenIds.map((chickenId: string) => Number(chickenId));
};

export const generateCoupon = (fee: number, raceId: number, chickenId: number, maxCapacity: number, userWalletId: string) => {
  try {
    const feeWei = Web3.utils.toWei(fee.toString(), 'ether');
    const hashBuffer = generateHashBuffer(
      ['uint256', 'uint256', 'uint256', 'uint256', 'address'],
      [feeWei, raceId, chickenId, maxCapacity, userWalletId],
    );
    const { privateAddress: adminSignerPrivateAddress } = getAdminSignerAddress();
    const signerPvtKey = Buffer.from(adminSignerPrivateAddress, 'hex');
    const coupon = createCoupon(hashBuffer, signerPvtKey);

    log.info({
      func: generateCoupon.name,
      raceId,
      fee,
      chickenId,
      maxCapacity,
      userWalletId,
      hashBuffer,
      coupon,
    }, 'Generate Coupon');

    return coupon;
  } catch (err) {
    log.error({
      func: generateCoupon.name,
      raceId,
      fee,
      chickenId,
      maxCapacity,
      userWalletId,
      err,
    });

    throw err;
  }
};

export const enter = async (
  raceModel: Race,
  chickenId: number,
  userWalletId: string,
  signature: string,
  data: any,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any) => void, onError: (err: any) => void,
  },
  attempts = 1,
) => {
  try {
    const { deadline, gasLimit, coupon } = data;
    const raceContract = await getRaceContract();

    await redisLock([`${config.lock.enterRace}/${userWalletId}`], 2 * 60 * 1000, async () => {
      const qty = Web3.utils.toWei(raceModel.fee.toString(), 'ether');
      const functionSignature = raceContract.methods.enter(qty, raceModel.id, Number(chickenId), raceModel.maxCapacity, coupon).encodeABI();

      // const batchId = await biconomyForwarderContract.methods.getBatch(userWalletId);
      const batchId = 0;
      const batchNonce = await getBatchNonce(userWalletId, batchId);

      const forwardTxRequest = buildForwardTxRequest({
        from: userWalletId,
        to: raceContract.options.address,
        gasLimit,
        batchId,
        batchNonce,
        data: functionSignature,
        deadline,
      });

      const domainSeparator = getDomainSeperator();

      const receipt = await executeMetaTransaction(
        config.BICONOMY_RACE_ENTER_API_ID,
        raceContract,
        userWalletId,
        forwardTxRequest,
        signature,
        domainSeparator,
        { onTx },
        gasLimit,
      );

      if (!Number(receipt.status)) {
        log.error({
          func: 'enter',
          raceId: raceModel.id,
          chickenId,
          signature,
          receipt,
        }, `Enter Receipt Fail For Race ${raceModel.id}`);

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
      func: 'enter',
      raceId: raceModel.id,
      chickenId,
      signature,
      err,
    }, `Enter Error For Race ${raceModel.id}`);

    if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
      log.warn({
        func: 'enter',
        raceId: raceModel.id,
        chickenId,
        signature,
      }, `Retry Enter With The Same Signature For Race ${raceModel.id}`);

      await sleep(6000);

      await enter(
        raceModel,
        chickenId,
        userWalletId,
        signature,
        data,
        { onTx, onReceipt, onError },
        attempts + 1,
      );

      return;
    }

    if (typeof onError === 'function') {
      onError(err);
    }
  }
};

export const enterWithAdmin = async (
  raceModel: Race,
  chickenId: number,
  userWalletId: string,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any, attempts?: number) => void, onError: (err: any, attempts?: number) => void,
  },
  attempts = 1,
) => {
  const { id: raceId, fee, maxCapacity } = raceModel;

  try {
    const raceContract = await getRaceContract();
    const {
      privateAddress: adminSignerPrivateAddress,
      publicAddress: adminSignerPublicAddress,
    } = getAdminSignerAddress();

    const feeWei = Web3.utils.toWei(fee.toString(), 'ether');
    const coupon = generateCoupon(fee, raceId, chickenId, maxCapacity, userWalletId);

    const functionSignature = raceContract.methods
      .enter(feeWei, raceId, chickenId, maxCapacity, coupon)
      .encodeABI();

    // const batchId = await biconomyForwarderContract.methods.getBatch(userWalletId);
    const batchId = 0;
    const batchNonce = await getBatchNonce(adminSignerPublicAddress, batchId);

    const forwardTxRequest = buildForwardTxRequest({
      from: adminSignerPublicAddress,
      to: raceContract.options.address,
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
      config.BICONOMY_RACE_ENTER_API_ID,
      raceContract,
      adminSignerPublicAddress,
      forwardTxRequest,
      signature,
      domainSeparator,
      { onTx },
      config.BICONOMY_CUSTOM_GAS_LIMIT,
    );

    if (!Number(receipt.status)) {
      log.error({
        func: 'enterWithAdmin',
        raceId,
        receipt,
      }, `Enter With Admin Fail For Race ${raceId}`);

      // so that it can be retried with new signature on the below catch
      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    if (typeof onReceipt === 'function') {
      onReceipt(receipt, attempts);
    }
  } catch (err: any) {
    if (isErrorRequireRetry(err.message) && attempts < config.NUMBER_OF_PAYOUT_RETRIES) {
      log.warn({
        func: 'enterWithAdmin',
        raceId,
      }, `Retry Enter With Admin With The Different Signature For Race ${raceId}`);

      await sleep(6000);

      await enterWithAdmin(raceModel, chickenId, userWalletId, { onTx, onReceipt, onError }, attempts + 1);
      return;
    }

    if (typeof onError === 'function') {
      onError(err, attempts);
    }
  }
};

export const payout = async (
  addressArr: string[], amountArr: string[], cid: number, raceId: number,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any, attempts?: number) => void, onError: (err: any, attempts?: number) => void,
  },
  attempts = 1,
) => {
  try {
    const raceContract = await getRaceContract();
    const {
      privateAddress: adminSignerPrivateAddress,
      publicAddress: adminSignerPublicAddress,
    } = getAdminSignerAddress();

    const functionSignature = raceContract.methods
      .payout(addressArr, amountArr, cid, raceId)
      .encodeABI();

    // const batchId = await biconomyForwarderContract.methods.getBatch(userWalletId);
    const batchId = 0;
    const batchNonce = await getBatchNonce(adminSignerPublicAddress, batchId);

    const forwardTxRequest = buildForwardTxRequest({
      from: adminSignerPublicAddress,
      to: raceContract.options.address,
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
      config.BICONOMY_RACE_PAYOUT_API_ID,
      raceContract,
      adminSignerPublicAddress,
      forwardTxRequest,
      signature,
      domainSeparator,
      { onTx },
      config.BICONOMY_CUSTOM_GAS_LIMIT,
    );

    if (!Number(receipt.status)) {
      log.error({
        func: 'payout',
        raceId,
        receipt,
      }, `Payout Receipt Fail For Race ${raceId}`);

      // so that it can be retried with new signature on the below catch
      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    if (typeof onReceipt === 'function') {
      onReceipt(receipt, attempts);
    }
  } catch (err: any) {
    if (isErrorRequireRetry(err.message) && attempts < config.NUMBER_OF_PAYOUT_RETRIES) {
      log.warn({
        func: 'payout',
        raceId,
      }, `Retry Payout With The Different Signature For Race ${raceId}`);

      await sleep(6000);

      await payout(addressArr, amountArr, cid, raceId, { onTx, onReceipt, onError }, attempts + 1);
      return;
    }

    if (typeof onError === 'function') {
      onError(err, attempts);
    }
  }
};

export const getRaceContractPrizePercent = async () => {
  const raceContract = await getRaceContract();

  const prizePercentFunc = async () => raceContract.methods.prizePercentage().call();
  const { result } = await exponentialBackOff(prizePercentFunc);

  return result;
};

export const getRaceContractFreeRaceMaxPrizePoolSize = async () => {
  const raceContract = await getRaceContract();

  const maxPoolSizeFunc = async () => raceContract.methods.maxPoolSize().call();
  const { result } = await exponentialBackOff(maxPoolSizeFunc);

  return Number(Web3.utils.fromWei(result.toString(), 'ether'));
};
