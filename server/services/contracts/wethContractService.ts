import Web3 from 'web3';

import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { getWethContract } from './web3Service';

export const getWethBalance = async (userWalletId: string) => {
  const wethContract = await getWethContract();
  const balanceOfFunc = async () => wethContract.methods.balanceOf(userWalletId).call();
  const { result } = await exponentialBackOff(balanceOfFunc);

  return Number(Web3.utils.fromWei(result.toString(), 'ether'));
};
