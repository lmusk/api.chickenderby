import * as sigUtil from '@metamask/eth-sig-util';
import * as moment from 'moment-timezone';
import Web3 from 'web3';

import config from '../../config';
import { buildForwardTxRequest, executeMetaTransaction, getAdminSignerAddress, getBatchNonce, getChickenStakingContract, getDataToSignForEIP712, getDomainSeperator } from './web3Service';
import { sleep, log } from '../../utils';
import { isErrorRequireRetry } from '../../utils/error';
import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { IUserStakeInfo } from '../../types/chicken-staking';

export class ChickenStakingContractService {
  private static instance: ChickenStakingContractService;

  constructor() {}

  static getInstance() {
    if (!ChickenStakingContractService.instance) {
      ChickenStakingContractService.instance = new ChickenStakingContractService();
    }

    return ChickenStakingContractService.instance;
  }

  async getContract() {
    return getChickenStakingContract();
  }

  async startStakingPeriod(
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
        .startStakingPeriod(startTimestamp)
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
        config.BICONOMY_CHICK_STAKING_START_STAKING_PERIOD_API_ID,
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
          func: this.startStakingPeriod.name,
          startTimestamp,
          receipt,
        }, `Start Staking Period For ${moment.unix(startTimestamp).format('YYYY-MM-DD HH:mm:ss')}`);

        // so that it can be retried with new signature on the below catch
        throw new Error('Sorry, transaction status was not successful. Please try again.');
      }

      if (typeof onReceipt === 'function') {
        onReceipt(receipt, attempts);
      }
    } catch (err: any) {
      if (isErrorRequireRetry(err.message) && attempts < config.NUMBER_OF_PAYOUT_RETRIES) {
        log.warn({
          func: this.startStakingPeriod.name,
          startTimestamp,
        }, `Retry Start Staking Period For ${moment.unix(startTimestamp).format('YYYY-MM-DD HH:mm:ss')}`);

        await sleep(6000);

        await this.startStakingPeriod(startTimestamp, { onTx, onReceipt, onError }, attempts + 1);
        return;
      }

      if (typeof onError === 'function') {
        onError(err, attempts);
      }
    }
  }

  async getPeriodFinish() {
    const contract = await this.getContract();

    const func = async () => contract.methods.periodFinish().call();
    const { result } = await exponentialBackOff(func);

    return Number(result);
  }

  async getUserStakeInfo(userWalletId: string): Promise<IUserStakeInfo> {
    const contract = await this.getContract();

    const func = async () => contract.methods.userStakeInfo(userWalletId).call();
    const { result } = await exponentialBackOff(func);

    return {
      chickenIdsStaked: result._chickensStaked?.map((chickenId: string) => Number(chickenId)),
      availableRewards: Number(Web3.utils.fromWei(result._availableRewards.toString(),  'ether')),
    };
  }

  async getChickenIdToInfo(chickenId: number): Promise<{index: number; staker: string;}> {
    const contract = await this.getContract();

    const func = async () => contract.methods.chickenIdToInfo(chickenId).call();

    const { result } = await exponentialBackOff(func);
    return result;
  }
}
