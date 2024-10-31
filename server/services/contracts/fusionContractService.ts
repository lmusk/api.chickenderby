// Config
import config from '../../config';

// Dependencies
import * as moment from 'moment-timezone';

// Models
import { FusionAssignment } from '../../sequelize/models/FusionAssignment';

// Contracts
import {
  toChecksumAddress,
  getTransactionReceiptMined,
  getFusionContract,
  generateHashBuffer,
  createCoupon,
  getFusionAdminSignerAddress,
  getBatchNonce,
  buildForwardTxRequest,
  getDomainSeperator,
  executeMetaTransaction,
} from './web3Service';
import { getOwnerOfChicken } from './chickenContractService';

// Types
import { TransactionPaidStatus } from '../../types/transactions/transactionPaidStatus';
import { Coupon } from '../../types/coupon/coupon';

// Utils
import { log, sleep } from '../../utils';
import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { isErrorRequireSameSignature } from '../../utils/error';
import { redisLock } from '../redisLock';

// Errors
import ContractError from '../../errors/contractError';
import Web3 from 'web3';

export const getFusionContractAddress = async () => {
  const raceContract = await getFusionContract();
  return raceContract.options.address;
};

export const balanceOf = async (userWalletId: string, tokenId: number): Promise<number> => {
  const fusionContract = await getFusionContract();

  const balanceOfFunc = async () => fusionContract.methods.balanceOf(userWalletId, tokenId).call();
  const { result: numberOfTokens } = await exponentialBackOff(
    balanceOfFunc,
  );

  return numberOfTokens;
};

export const getSerumMintPrice = async (tokenId: number): Promise<number> => {
  const fusionContract = await getFusionContract();

  const tokenPriceFunc = async () => fusionContract.methods.tokenPrice(tokenId).call();
  const { result } = await exponentialBackOff(tokenPriceFunc);

  return Number(Web3.utils.fromWei(result.toString(), 'ether'));
};

export const getTotalMintedAmount = async (tokenId: number): Promise<number> => {
  const fusionContract = await getFusionContract();

  const totalMintFunc = async () => fusionContract.methods.totalMint(tokenId).call();
  const { result: totalMint } = await exponentialBackOff(
    totalMintFunc,
  );

  return Number(totalMint);
};

export const getMintLimitAmount = async (tokenId: number): Promise<number> => {
  const fusionContract = await getFusionContract();

  const mintLimitFunc = async () => fusionContract.methods.mintLimit(tokenId).call();
  const { result: mintLimit } = await exponentialBackOff(
    mintLimitFunc,
  );

  return Number(mintLimit);
};

export const getIsSerumMintAllowed = async (): Promise<boolean> => {
  const fusionContract = await getFusionContract();
  const isMintingActivatedFunc = async () => fusionContract.methods.isMintingActivated().call();
  const { result: isMintingActivated } = await exponentialBackOff(
    isMintingActivatedFunc,
  );

  return isMintingActivated;
};

export const generateCoupon = (materialChickenIds: number[], serums: number, fusedChickenId: number, userWalletId: string) => {
  try {
    const hashBuffer = generateHashBuffer(
      ['uint256[]', 'uint256', 'uint256', 'address'],
      [materialChickenIds, serums, fusedChickenId, userWalletId],
    );
    const { privateAddress: adminSignerPrivateAddress } = getFusionAdminSignerAddress();
    const signerPvtKey = Buffer.from(adminSignerPrivateAddress, 'hex');
    const coupon = createCoupon(hashBuffer, signerPvtKey);

    log.info({
      func: 'generateCoupon',
      materialChickenId1: materialChickenIds[0],
      materialChickenId2: materialChickenIds[1],
      serums,
      fusedChickenId,
      userWalletId,
      hashBuffer,
      coupon,
    }, 'Generate Coupon');

    return coupon;
  } catch (err) {
    log.error({
      func: 'generateCoupon',
      materialChickenId1: materialChickenIds[0],
      materialChickenId2: materialChickenIds[1],
      serums,
      fusedChickenId,
      userWalletId,
      err,
    });

    throw err;
  }
};

const isFusionContractSuccess = async (fusionAssignment: FusionAssignment) => {
  const { userWalletId, fusedChickenId } = fusionAssignment;
  const ownerAddress = await getOwnerOfChicken(fusedChickenId);

  return ownerAddress && toChecksumAddress(ownerAddress) === toChecksumAddress(userWalletId);
};

// Used for fuse
export const checkFusionTransaction = async (fusionAssignment: FusionAssignment) => {
  const {
    userWalletId,
    materialChickenId1,
    materialChickenId2,
    serums,
    fusedChickenId,
    data,
  } = fusionAssignment;

  let paidStatus = TransactionPaidStatus.Paid;
  try {
    const receipt = await getTransactionReceiptMined(fusionAssignment, moment.utc());
    if (!Number(receipt?.status)) {
      log.error({
        func: 'checkFusionTransaction',
        userWalletId,
        materialChickenId1,
        materialChickenId2,
        serums,
        fusedChickenId,
        transactionHash: fusionAssignment.transactionHash,
        data,
        receipt,
      }, 'checkFusionTransaction Receipt Fail');

      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    log.info({
      func: 'checkFusionTransaction',
      userWalletId,
      materialChickenId1,
      materialChickenId2,
      serums,
      fusedChickenId,
      transactionHash: fusionAssignment.transactionHash,
      data,
      receipt,
    }, 'checkFusionTransaction On receipt');
  } catch (err: any) {
    log.error({
      func: 'checkFusionTransaction',
      userWalletId,
      materialChickenId1,
      materialChickenId2,
      serums,
      fusedChickenId,
      transactionHash: fusionAssignment.transactionHash,
      err,
    }, 'checkFusionTransaction On Error');

    let errorMsg = err.message;
    const isContractSuccess = await isFusionContractSuccess(fusionAssignment);
    if (isContractSuccess) {
      // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
      // sometimes the previous transaction is mined while we are generating new one
      // so new one fails with the `Signer and signature do not match` error
      // in that case, we have to mark the transaction as completed because it's actually a successful transaction
      paidStatus = TransactionPaidStatus.Paid;
    } else if (errorMsg?.includes('Transaction was not mined within')) {
      throw new ContractError(errorMsg, {
        transactionHash: fusionAssignment.transactionHash,
      });
    } else {
      if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
        errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
      }

      throw new ContractError(errorMsg, {
        transactionHash: fusionAssignment.transactionHash,
      });
    }
  }

  return paidStatus;
};

export const estimateGasLimitForFuse = async (materialChickenIds: number[], serums: number, fusedChickenId: number, coupon: Coupon, userWalletId: string) => {
  const fusionContract = await getFusionContract();
  const estimateGasFunc = async () => fusionContract.methods
    .fuse(materialChickenIds, serums, fusedChickenId, coupon)
    .estimateGas({ from: userWalletId });
  const { result: gasLimit } = await exponentialBackOff(estimateGasFunc);

  return gasLimit;
};

export const estimateGasLimitForMint = async (userWalletId: string, serumId: number, amount: number) => {
  const fusionContract = await getFusionContract();
  const estimateGasFunc = async () => fusionContract.methods
    .mint(serumId, amount)
    .estimateGas({ from: userWalletId });
  const { result: gasLimit } = await exponentialBackOff(estimateGasFunc);

  return gasLimit;
};

export const mintSerums = async (
  serumMintId: number,
  serumId: number,
  amount: number,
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
    const { deadline, gasLimit } = data;
    const fusionContract = await getFusionContract();

    await redisLock([`${config.lock.enterRace}/${userWalletId}`], 2 * 60 * 1000, async () => {
      const functionSignature = fusionContract.methods.mint(serumId, amount).encodeABI();

      // const batchId = await biconomyForwarderContract.methods.getBatch(userWalletId);
      const batchId = 0;
      const batchNonce = await getBatchNonce(userWalletId, batchId);

      const forwardTxRequest = buildForwardTxRequest({
        from: userWalletId,
        to: fusionContract.options.address,
        gasLimit,
        batchId,
        batchNonce,
        data: functionSignature,
        deadline,
      });

      const domainSeparator = getDomainSeperator();

      const receipt = await executeMetaTransaction(
        config.BICONOMY_SERUM_MINT_API_ID,
        fusionContract,
        userWalletId,
        forwardTxRequest,
        signature,
        domainSeparator,
        { onTx },
        gasLimit,
      );

      if (!Number(receipt.status)) {
        log.error({
          func: 'mintSerum',
          serumMintId,
          serumId,
          amount,
          userWalletId,
          signature,
          data,
          receipt,
        }, `Serum Mint Receipt Fail ${serumMintId}`);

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
      func: 'mintSerum',
      serumMintId,
      serumId,
      amount,
      userWalletId,
      signature,
      data,
      err,
    }, `Serum Mint For ${serumMintId}`);

    if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
      log.warn({
        func: 'mintSerum',
        serumMintId,
        serumId,
        amount,
        userWalletId,
        signature,
        data,
      }, `Retry Serum Mint With The Same Signature For Serum Mint ${serumMintId}`);

      await sleep(6000);

      await mintSerums(
        serumMintId,
        serumId,
        amount,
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
