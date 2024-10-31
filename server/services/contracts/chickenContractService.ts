import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { getMultiCallProvider, getChickenContract, getPolygonWeb3 } from './web3Service';

export const getChickenContractAddress = async () => {
  const chickenContract = await getChickenContract();
  return chickenContract.options.address;
};

export const getOwnerOfChicken = async (chickenId: number) => {
  const chickenContract = await getChickenContract();

  const getOwnerOfChickenFunc = async () => chickenContract.methods.ownerOf(chickenId).call();

  try {
    const { result: owner } = await exponentialBackOff(getOwnerOfChickenFunc);
    return owner;
  } catch (err) {
    return null;
  }
};

/*
export const getOwnersOfChickens = async (chickenIds: number[]) => {
  const chickenContract = await getChickenContract();
  const multiCallProvider = getMultiCallProvider();

  const ownerOfs = chickenIds.map((chickenId) => chickenContract.methods.ownerOf(chickenId));
  const getOwnersFunc = async () => multiCallProvider.aggregate(ownerOfs);
  const { result: owners } = await exponentialBackOff(
    getOwnersFunc,
  );

  return owners;
};
*/

// Multi-call fails when one of chickens is burnt
export const getOwnersOfChickens = async (chickenIds: number[]) => {
  const owners: string[] = [];
  for (const chickenId of chickenIds) {
    const owner = await getOwnerOfChicken(chickenId);
    owners.push(owner);
  }

  return owners;
};

export const getChickenIdsForUserWalletId = async (userWalletId: string): Promise<number[]> => {
  const chickenContract = await getChickenContract();

  const chickenDerbyBalanceFunc = async () => chickenContract.methods.balanceOf(userWalletId).call();
  const { result: chickenDerbyBalance } = await exponentialBackOff(
    chickenDerbyBalanceFunc,
  );

  const tokenOfOwnerByIndexs: any[] = [];
  for (let i = 0; i < chickenDerbyBalance; i += 1) {
    tokenOfOwnerByIndexs.push(chickenContract.methods.tokenOfOwnerByIndex(userWalletId, i));
  }

  const multiCallProvider = getMultiCallProvider();

  const getChickenIdsFunc = async () => multiCallProvider.aggregate(tokenOfOwnerByIndexs);
  const { result: chickenIds } = await exponentialBackOff(
    getChickenIdsFunc,
  );

  return chickenIds.map((chickenId: string) => Number(chickenId));
};

export const getChickenIdsForUserWalletIds = async (userWalletIds: string[]): Promise<{
  userWalletId: string,
  chickenIds: number[],
}[]> => {
  const chickenContract = await getChickenContract();
  const multiCallProvider = getMultiCallProvider();

  const balanceOfs = userWalletIds.map((userWalletId) => chickenContract.methods.balanceOf(userWalletId));
  const getChickenBalancesFunc = async () => multiCallProvider.aggregate(balanceOfs);
  const { result: chickenBalances } = await exponentialBackOff(
    getChickenBalancesFunc,
  );

  const tokenOfOwnerByIndexs: any[] = [];
  for (let i = 0; i < chickenBalances.length; i += 1) {
    const chickenBalance = chickenBalances[i];
    const userWalletId = userWalletIds[i];
    for (let j = 0; j < chickenBalance; j += 1) {
      tokenOfOwnerByIndexs.push(chickenContract.methods.tokenOfOwnerByIndex(userWalletId, j));
    }
  }

  const getChickenIdsFunc = async () => multiCallProvider.aggregate(tokenOfOwnerByIndexs);
  const { result: chickenIds } = await exponentialBackOff(
    getChickenIdsFunc,
  );

  return chickenBalances.map((balance: number, i: number) => ({
    userWalletId: userWalletIds[i],
    chickenIds: chickenIds.splice(0, balance).map((chickenId: string) => Number(chickenId)),
  }));
};

export const getChickenOwnerAccount = async (chickenOwnerPrivateKey: string) => {
  const polygonWeb3 = getPolygonWeb3();
  const { wallet } = polygonWeb3.eth.accounts;

  const account = Object.values(wallet).find((v: any) => v.privateKey?.replace('0x', '') === chickenOwnerPrivateKey);
  if (account) {
    return account;
  }

  return wallet.add(chickenOwnerPrivateKey);
};

export const getTotalSupply = async () => {
  const chickenContract = await getChickenContract();

  const func = async () => chickenContract.methods.totalSupply().call();
  const { result } = await exponentialBackOff(func);

  return Number(result);
};

export const getBalance = async (userWalletId: string) => {
  const chickenContract = await getChickenContract();

  const chickenDerbyBalanceFunc = async () => chickenContract.methods.balanceOf(userWalletId).call();
  const { result } = await exponentialBackOff(
    chickenDerbyBalanceFunc,
  );

  return Number(result);
};
