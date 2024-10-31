import Web3 from 'web3';

import {
  getCoinPresaleContract,
} from './web3Service';
import { exponentialBackOff } from '../../utils/exponentialBackoff';

export class CoinPresaleContractService {
  private static instance: CoinPresaleContractService;

  constructor() {}

  static getInstance() {
    if (!CoinPresaleContractService.instance) {
      CoinPresaleContractService.instance = new CoinPresaleContractService();
    }

    return CoinPresaleContractService.instance;
  }

  async getContract() {
    return getCoinPresaleContract();
  }

  async getPresaleUsersCount() {
    const contract = await this.getContract();
    const getPresaleUsersCountFunc = async () => contract.methods.getPresaleUsersCount().call();
    const { result } = await exponentialBackOff(getPresaleUsersCountFunc);

    return Number(result);
  }

  async getPresaleUsers(fromIndex: number, toIndex: number) {
    const contract = await this.getContract();
    const getPresaleUsersFunc = async () => contract.methods.getPresaleUsers(fromIndex, toIndex).call();
    const { result } = await exponentialBackOff(getPresaleUsersFunc);

    return result;
  }

  async getUserDeposits(userWalletId: string) {
    const contract = await this.getContract();
    const getUserDepositsFunc = async () => contract.methods.userDeposits(userWalletId).call();
    const { result } = await exponentialBackOff(getUserDepositsFunc);

    return Number(Web3.utils.fromWei(result));
  }
}
