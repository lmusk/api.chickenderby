import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { getClothingContract, getMultiCallProvider } from './web3Service';

export const getClothingsForUserWalletId = async (address: string) => {
  const clothingContract = await getClothingContract();
  const getUserInfoFunc = async () => clothingContract.methods.getUserInfo(address).call();
  const { result } = await exponentialBackOff(getUserInfoFunc);

  const clothingIds: number[] = result['0'];
  const clothingCounts: number[] = result['1'];

  const data: {
    [clothingId: number]: number,
  } = {};

  for (let i = 0; i < clothingIds.length; i += 1) {
    data[clothingIds[i]] = clothingCounts[i];
  }

  return data;
};

export const getClothingCountByUserWalletId = async (userWalletId: string, clothingId: number) => {
  const clothingContract = await getClothingContract();
  const balanceOfFunc = async () => clothingContract.methods.balanceOf(userWalletId, clothingId).call();
  const { result } = await exponentialBackOff(balanceOfFunc);

  return result;
};

export const getTotalSupplyByClothingIds = async (clothingIds: string[]) => {
  const clothingContract = await getClothingContract();
  const multiCallProvider = getMultiCallProvider();

  const getTotalSupplyFuncs: any[] = [];
  for (const clothingId of clothingIds) {
    getTotalSupplyFuncs.push(clothingContract.methods.totalSupply(clothingId));
  }

  const getTotalSuppliesFunc = async () => multiCallProvider.aggregate(getTotalSupplyFuncs);
  const { result } = await exponentialBackOff(
    getTotalSuppliesFunc,
  );

  const data: {
    [clothingId: string]: number,
  } = {};

  for (const [index, clothingId] of Object.entries(clothingIds)) {
    data[clothingId] = result[index];
  }

  return data;
};

export const getMaxNumberByClothingIds = async (clothingIds: string[]) => {
  const clothingContract = await getClothingContract();
  const multiCallProvider = getMultiCallProvider();

  const getMaxNumberFuncs: any[] = [];
  for (const clothingId of clothingIds) {
    getMaxNumberFuncs.push(clothingContract.methods.getMaxNumber(clothingId));
  }

  const getMaxNumbersFunc = async () => multiCallProvider.aggregate(getMaxNumberFuncs);
  const { result } = await exponentialBackOff(
    getMaxNumbersFunc,
  );

  const data: {
    [clothingId: string]: number,
  } = {};

  for (const [index, clothingId] of Object.entries(clothingIds)) {
    data[clothingId] = result[index];
  }

  return data;
};
