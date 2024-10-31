import config from '../../config';

import { sleep, log } from '../../utils';
import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { redisLock } from '../redisLock';
import { getBatchNonce, buildForwardTxRequest, getDomainSeperator, executeMetaTransaction, getLandContract } from './web3Service';
import { isErrorRequireSameSignature } from '../../utils/error';

export const mintLand = async (
  landMintId: number,
  userWalletId: string,
  amount: number,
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
    const landContract = await getLandContract();

    await redisLock([`${config.lock.mintLand}/mint-land/${landMintId}`], 2 * 60 * 1000, async () => {
      const functionSignature = landContract.methods.mint(amount).encodeABI();

      const batchId = 0;
      const batchNonce = await getBatchNonce(userWalletId, batchId);

      const forwardTxRequest = buildForwardTxRequest({
        from: userWalletId,
        to: config.LAND_CONTRACT.address,
        gasLimit,
        batchId,
        batchNonce,
        data: functionSignature,
        deadline,
      });

      const domainSeparator = getDomainSeperator();

      const receipt = await executeMetaTransaction(
        config.BICONOMY_LAND_MINT_API_ID,
        landContract,
        userWalletId,
        forwardTxRequest,
        signature,
        domainSeparator,
        { onTx },
        gasLimit,
      );

      if (!Number(receipt.status)) {
        log.error({
          func: 'mint',
          landMintId,
          userWalletId,
          amount,
          signature,
          receipt,
        }, `Mint Land Receipt Fail For ${landMintId}`);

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
    if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
      log.warn({
        func: 'mint',
        landMintId,
        userWalletId,
        amount,
        signature,
      }, `Retry Mint Land With The Same Signature For ${landMintId}`);

      await sleep(5000);

      await mintLand(
        landMintId,
        userWalletId,
        amount,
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

export const getLandIdsForUserWalletId = async (userWalletId: string) => {
  const landContract = await getLandContract();

  const getLandIdsForUserWalletIdFunc = async () => landContract.methods.tokensOwnedByAddress(userWalletId).call();
  const { result } = await exponentialBackOff(getLandIdsForUserWalletIdFunc);

  return result;
};

export const getOwnerOfLand = async (landId: number) => {
  const landContract = await getLandContract();
  const getOwnerOfLandFunc = async () => landContract.methods.ownerOf(landId).call();
  const { result } = await exponentialBackOff(getOwnerOfLandFunc);

  return result;
};

export const getIsChickenOwnerSaleActive = async () => {
  const landContract = await getLandContract();
  const isChickenOwnerSaleActiveFunc = async () => landContract.methods.isChickenOwnerSaleActive().call();
  const { result } = await exponentialBackOff(isChickenOwnerSaleActiveFunc);

  return result;
};

export const getIsPublicSaleActive = async () => {
  const landContract = await getLandContract();
  const isPublicSaleActiveFunc = async () => landContract.methods.isPublicSaleActive().call();
  const { result } = await exponentialBackOff(isPublicSaleActiveFunc);

  return result;
};

export const getMaxMintAmount = async () => {
  const landContract = await getLandContract();

  const getMaxMintAmountFunc = async () => landContract.methods.maxMintAmount().call();
  const { result } = await exponentialBackOff(getMaxMintAmountFunc);

  return result;
};

export const getLandMintPrice = async () => {
  const landContract = await getLandContract();

  const getMintPriceFunc = async () => landContract.methods.price().call();
  const { result } = await exponentialBackOff(getMintPriceFunc);

  return result;
};

export const getMintPaused = async () => {
  const landContract = await getLandContract();

  const getMintPausedFunc = async () => landContract.methods.paused().call();
  const { result } = await exponentialBackOff(getMintPausedFunc);

  return result;
};
