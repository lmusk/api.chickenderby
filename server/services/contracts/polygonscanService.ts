// Dependencies
import axios from 'axios';

// Config
import config from '../../config';

// Services
import { fromContractTimestampToDate } from './web3Service';

// Utils
import { exponentialBackOff } from '../../utils/exponentialBackoff';

const transformSale = (sale: any) => {
  const {
    contractAddress, tokenID, tokenValue, hash, nonce, timeStamp, ...other
  } = sale;

  return {
    ...other,
    nftContract: contractAddress,
    tokenId: Number(tokenID),
    quantity: Number(tokenValue) || 1,
    nonce: Number(nonce),
    timestamp: fromContractTimestampToDate(Number(timeStamp)),
    transactionHash: hash,
  };
};

export const getLastChickenSales = async (page = 1, limit = 100) => {
  const getLastChickenSalesFunc = async () => axios.get(config.POLYGONSCAN_API_URL, {
    params: {
      module: 'account',
      action: 'tokennfttx',
      contractaddress: config.CHICKEN_CONTRACT.address,
      page,
      offset: limit,
      sort: 'desc',
      apiKey: config.POLYGONSCAN_API_KEY,
    },
    headers: {
      'Content-Type': 'application/json;charset=utf-8',
    },
  });

  const { result: response } = await exponentialBackOff(getLastChickenSalesFunc);
  if (Number(response.data?.status)) {
    return response.data.result.map((sale: any) => transformSale(sale));
  }

  return [];
};

export const getLastClothingSales = async (page = 1, limit = 100) => {
  const getLastClothingSalesFunc = async () => axios.get(config.POLYGONSCAN_API_URL, {
    params: {
      module: 'account',
      action: 'token1155tx',
      contractaddress: config.CLOTHING_CONTRACT.address,
      page,
      offset: limit,
      sort: 'desc',
      apiKey: config.POLYGONSCAN_API_KEY,
    },
    headers: {
      'Content-Type': 'application/json;charset=utf-8',
    },
  });

  const { result: response } = await exponentialBackOff(getLastClothingSalesFunc);
  if (Number(response.data?.status)) {
    return response.data.result.map((sale: any) => transformSale(sale));
  }

  return [];
};
