import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { getCollectionManagerContract } from './web3Service';

export const isCollectionWhitelisted = async (nftContract: string) => {
  const collectionManagerContract = await getCollectionManagerContract();

  const isCollectionWhitelistedFunc = async () => collectionManagerContract.methods.isCollectionWhitelisted(nftContract).call();

  const { result: isWhiteListed } = await exponentialBackOff(isCollectionWhitelistedFunc);

  return isWhiteListed;
};
