import Web3 from 'web3';

import { getBawkContract } from './web3Service';
import { exponentialBackOff } from '../../utils/exponentialBackoff';

export class BawkContractService {
  private static instance: BawkContractService;

  constructor() {}

  static getInstance() {
    if (!BawkContractService.instance) {
      BawkContractService.instance = new BawkContractService();
    }

    return BawkContractService.instance;
  }

  async getContract() {
    return getBawkContract();
  }

  async getBalance(userWalletId: string) {
    const contract = await this.getContract();

    const func = async () => contract.methods.balanceOf(userWalletId).call();
    const { result } = await exponentialBackOff(func);

    return Number(Web3.utils.fromWei(result.toString(), 'ether'));
  }
}
