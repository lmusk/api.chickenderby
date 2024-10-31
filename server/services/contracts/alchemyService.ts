// Dependencies
import axios from 'axios';
import { Network, Alchemy, AlchemyEventType  } from 'alchemy-sdk';

// Config
import config from '../../config';

// Utils
import { exponentialBackOff } from '../../utils/exponentialBackoff';

const alchemySDK = new Alchemy({
  apiKey: config.ALCHEMY_POLYGON_API_KEY,
  network: Network.MATIC_MAINNET,
});

const alchemyETHSDK = new Alchemy({
  apiKey: config.isProduction ? config.ALCHEMY_ETH_API_KEY : config.ALCHEMY_SEPOILA_API_KEY,
  network: config.isProduction ? Network.ETH_MAINNET : Network.ETH_SEPOLIA,
});

export const getTransactionReceipt = async (txHash: string) => {
  const ethGetTransactionReceiptFunc = async () => axios.post(config.POLYGON_MAINNET_PROVIDER_URL, {
    jsonrpc: '2.0',
    method: 'eth_getTransactionReceipt',
    params: [txHash],
    id: 0,
  }, {
    headers: {
      'Content-Type': 'application/json;charset=utf-8',
    },
  });

  const { result: response } = await exponentialBackOff(ethGetTransactionReceiptFunc);

  return response.data.result;
};

export const getTransactionByHash = async (txHash: string) => {
  const ethGetTransactionByHashFunc = async () => axios.post(config.POLYGON_MAINNET_PROVIDER_URL, {
    jsonrpc: '2.0',
    method: 'eth_getTransactionByHash',
    params: [txHash],
    id: 0,
  }, {
    headers: {
      'Content-Type': 'application/json;charset=utf-8',
    },
  });

  const { result: response } = await exponentialBackOff(ethGetTransactionByHashFunc);

  return response.data.result;
};

const getContractMetadata = async (nftContract: string) => {
  const url = `${config.ALCHEMY_POLYGON_MAINNET_URL}/nft/v2/${config.ALCHEMY_POLYGON_API_KEY}/getContractMetadata`;
  const getContractMetadataFunc = async () => axios.get(url, {
    params: {
      contractAddress: nftContract,
    },
  });

  const { result: response } = await exponentialBackOff(getContractMetadataFunc);
  return response.data;
};

export const getTotalSupply = async (nftContract: string) => {
  const contractMetadata = await getContractMetadata(nftContract);
  return Number(contractMetadata?.contractMetadata?.totalSupply);
};

export const getOwnersForCollection = async (nftContract: string, withTokenBalances = false) => {
  const url = `${config.ALCHEMY_POLYGON_MAINNET_URL}/nft/v2/${config.ALCHEMY_POLYGON_API_KEY}/getOwnersForCollection`;
  const getOwnersForCollectionFunc = async () => axios.get(url, {
    params: {
      contractAddress: nftContract,
      withTokenBalances,
    },
  });

  const { result: response } = await exponentialBackOff(getOwnersForCollectionFunc);
  return response.data.ownerAddresses;
};

export const getNumberOfOwnersForCollection = async (nftContract: string): Promise<number> => {
  const owners = await getOwnersForCollection(nftContract);
  return owners.length;
};

export const getOwnersForToken = async (nftContract: string, tokenId: number): Promise<string[]> => {
  const url = `${config.ALCHEMY_POLYGON_MAINNET_URL}/nft/v2/${config.ALCHEMY_POLYGON_API_KEY}/getOwnersForToken`;
  const getOwnersForTokenFunc = async () => axios.get(url, {
    params: {
      contractAddress: nftContract,
      tokenId,
    },
  });

  const { result: response } = await exponentialBackOff(getOwnersForTokenFunc);
  return response.data.owners;
};

export const getNFTs = async (userWalletId: string, nftContract: string, withMetadata = false) => {
  const url = `${config.ALCHEMY_POLYGON_MAINNET_URL}/nft/v2/${config.ALCHEMY_POLYGON_API_KEY}/getNFTs`;

  const nfts: {
    tokenId: number;
    balance: number;
  }[] = [];

  let pageKey: string = undefined;
  do {
    const getNFTsFunc = async () => axios.get(url, {
      params: {
        owner: userWalletId,
        contractAddresses: [nftContract],
        pageKey,
        withMetadata,
      },
    });

    const { result: response } = await exponentialBackOff(getNFTsFunc);
    const results = response.data.ownedNfts.map((nft: any) => ({
      tokenId: Number(nft.id.tokenId),
      balance: Number(nft.balance),
    }));

    pageKey = response.data.pageKey;
    nfts.push(...results);
  } while (pageKey);

  return nfts;
};

export const subscribeAlchemy = (eventName: AlchemyEventType, listener: any) => {
  alchemySDK.ws.on(eventName, listener);
};

export const unsubscribeAlchemy = (eventName: AlchemyEventType, listener: any) => {
  alchemySDK.ws.off(eventName, listener);
};

export const subscribeAlchemyETH = (eventName: AlchemyEventType, listener: any) => {
  alchemyETHSDK.ws.on(eventName, listener);
};

export const unsubscribeAlchemyETH = (eventName: AlchemyEventType, listener: any) => {
  alchemyETHSDK.ws.off(eventName, listener);
};
