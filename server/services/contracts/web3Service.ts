import Web3 from 'web3';
import axios from 'axios';
import * as moment from 'moment-timezone';
const Biconomy = require('@biconomy/mexa');
import * as ethers from 'ethers';
import Multicall from '@dopex-io/web3-multicall';
import * as ethUtil from 'ethereumjs-util';
import { AbiItem } from 'web3-utils';
import { Contract } from 'web3-eth-contract';

import config from '../../config';
import { sleep, log } from '../../utils';
import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { ZERO_ADDRESS, EATER_ADDRESS } from '../../utils/constants';

import { MarketplaceAssignment } from '../../sequelize/models/MarketplaceAssignment';
import { FusionAssignment } from '../../sequelize/models/FusionAssignment';

import { getTransactionReceipt, getOwnersForToken } from './alchemyService';
import { ContractType } from '../../types/contracts/contractType';
import { ForwardRequest } from '../../types/contracts/forwardRequest';
import { BAWK_STAKING_CONTRACT } from '../../abi/bawkStakingContract';
import { BAWK_ESCROW_CONTRACT } from '../../abi/bawkEscrowContract';
import { BAWK_CONTRACT } from '../../abi/bawkContract';

const polygonWeb3 = new Web3(config.POLYGON_MAINNET_PROVIDER_URL);
const ethWeb3 = new Web3(config.ETH_MAINNET_PROVIDER_URL);
const multicallProvider = new Multicall({
  chainId: config.MATIC_CHAIN_ID,
  provider: config.POLYGON_MAINNET_PROVIDER_URL,
});

let landContract: Contract;
let raceContract: Contract;
let chickenStakingContract: Contract;
let chickenContract: Contract;
let clothingContract: Contract;
let biconomyForwarderContract: Contract;
let collectionManagerContract: Contract;
let marketplaceContract: Contract;
let wethContract: Contract;
let fusionContract: Contract;
let chainLinkEthUsdContract: Contract;
let bawkStakingContract: Contract;
let bawkEscrowContract: Contract;
let bawkContract: Contract;
let bawkPresaleContract: Contract;
let coinPresaleContract: Contract;

const adminSignerWallet = config.ADMIN_SIGNER_PRIVATE_ADDRESS && polygonWeb3.eth.accounts.wallet.add(config.ADMIN_SIGNER_PRIVATE_ADDRESS);
const marketplaceAdminSignerWallet = config.MARKETPLACE_ADMIN_SIGNER_PRIVATE_ADDRESS && polygonWeb3.eth.accounts.wallet.add(config.MARKETPLACE_ADMIN_SIGNER_PRIVATE_ADDRESS);
const fusionAdminSignerWallet = config.FUSION_ADMIN_SIGNER_PRIVATE_ADDRESS && polygonWeb3.eth.accounts.wallet.add(config.FUSION_ADMIN_SIGNER_PRIVATE_ADDRESS);
const wearablesOwnerWallet = config.WEARABLES_OWNER_PRIVATE_ADDRESS && polygonWeb3.eth.accounts.wallet.add(config.WEARABLES_OWNER_PRIVATE_ADDRESS);

// Initialize biconomy
const polygonProvider = new Web3.providers.HttpProvider(
  config.POLYGON_MAINNET_PROVIDER_URL,
);
const biconomy = new Biconomy.Biconomy(polygonProvider, {
  apiKey: config.BICONOMY_API_KEY,
  debug: false,
});

// This web3 instance is used to read from and write to contract via meta transactions.
const web3Biconomy = new Web3(biconomy);

let biconomyStatus = 'pending';

const domainType = [
  { name: 'name', type: 'string' },
  { name: 'version', type: 'string' },
  { name: 'verifyingContract', type: 'address' },
  { name: 'salt', type: 'bytes32' },
];

const forwardRequestType = [
  { name: 'from', type: 'address' },
  { name: 'to', type: 'address' },
  { name: 'token', type: 'address' },
  { name: 'txGas', type: 'uint256' },
  { name: 'tokenGasPrice', type: 'uint256' },
  { name: 'batchId', type: 'uint256' },
  { name: 'batchNonce', type: 'uint256' },
  { name: 'deadline', type: 'uint256' },
  { name: 'data', type: 'bytes' },
];

const initializeBiconomyContracts = () => {
  raceContract = new web3Biconomy.eth.Contract(
    config.RACE_CONTRACT.abi as AbiItem[],
    config.RACE_CONTRACT.address,
  );

  chickenContract = new polygonWeb3.eth.Contract(config.CHICKEN_CONTRACT.abi as AbiItem[], config.CHICKEN_CONTRACT.address);

  landContract = new web3Biconomy.eth.Contract(config.LAND_CONTRACT.abi as AbiItem[], config.LAND_CONTRACT.address);

  // For now, we are using the write operations of clothing contract only for airdrops which is not biconomy gasless transactions
  // clothingContract = new web3Biconomy.eth.Contract(config.CLOTHING_CONTRACT.abi as AbiItem[], config.CLOTHING_CONTRACT.address);
  clothingContract = new polygonWeb3.eth.Contract(config.CLOTHING_CONTRACT.abi as AbiItem[], config.CLOTHING_CONTRACT.address);

  biconomyForwarderContract = new web3Biconomy.eth.Contract(
    config.BICONOMY_FORWARDER_CONTRACT.abi as AbiItem[],
    config.BICONOMY_FORWARDER_CONTRACT.address,
  );

  collectionManagerContract = new polygonWeb3.eth.Contract(
    config.COLLECTION_MANAGER_CONTRACT.abi as AbiItem[],
    config.COLLECTION_MANAGER_CONTRACT.address,
  );

  marketplaceContract = new web3Biconomy.eth.Contract(
    config.MARKETPLACE_CONTRACT.abi as AbiItem[],
    config.MARKETPLACE_CONTRACT.address,
  );

  wethContract = new web3Biconomy.eth.Contract(
    config.WETH_CONTRACT.abi as AbiItem[],
    config.WETH_CONTRACT.address,
  );

  fusionContract = new web3Biconomy.eth.Contract(
    config.FUSION_CONTRACT.abi as AbiItem[],
    config.FUSION_CONTRACT.address,
  );

  chainLinkEthUsdContract = new ethWeb3.eth.Contract(config.CHAINLINK_ETH_USD_CONTRACT.abi as AbiItem[], config.CHAINLINK_ETH_USD_CONTRACT.address);

  chickenStakingContract = new web3Biconomy.eth.Contract(
    config.CHICKEN_STAKING_CONTRACT.abi as AbiItem[],
    config.CHICKEN_STAKING_CONTRACT.address,
  );

  bawkStakingContract = new web3Biconomy.eth.Contract(
    BAWK_STAKING_CONTRACT.abi as AbiItem[],
    BAWK_STAKING_CONTRACT.address,
  );

  bawkEscrowContract = new web3Biconomy.eth.Contract(
    BAWK_ESCROW_CONTRACT.abi as AbiItem[],
    BAWK_ESCROW_CONTRACT.address,
  );

  bawkContract = new web3Biconomy.eth.Contract(
    BAWK_CONTRACT.abi as AbiItem[],
    BAWK_CONTRACT.address,
  );
  bawkPresaleContract = new ethWeb3.eth.Contract(config.BAWK_PRESALE_CONTRACT.abi as AbiItem[], config.BAWK_PRESALE_CONTRACT.address);

  coinPresaleContract = new ethWeb3.eth.Contract(config.COIN_PRESALE_CONTRACT.abi as AbiItem[], config.COIN_PRESALE_CONTRACT.address);

  biconomyStatus = 'ready';
  return biconomyStatus;
};

/*
biconomy
  .onEvent(biconomy.READY, async () => {
    log.info({
      func: 'biconomy.on',
    }, 'biconomy ready!');
  })
  .onEvent(biconomy.ERROR, async (err, message) => {
    log.error({
      func: 'biconomy.on',
      message,
      err,
    }, 'biconomy error!');
  });
*/

export const waitUntilBiconomyReady = async () => {
  if (biconomyStatus !== 'pending') {
    return biconomyStatus;
  }

  return new Promise((resolve, reject) => {
    biconomy
      .onEvent(biconomy.READY, async () => {
        log.info({
          func: 'biconomy.on',
        }, 'biconomy ready!');

        resolve(initializeBiconomyContracts());
      })
      .onEvent(biconomy.ERROR, async (err: any, message: string) => {
        log.error({
          func: 'biconomy.on',
          message,
          err,
        }, 'biconomy error!');

        biconomyStatus = 'error';
        reject(err);
      });
  });
};

const getSignatureParameters = (signature: string) => {
  if (!Web3.utils.isHexStrict(signature)) {
    throw new Error(`Given value ${signature} is not a valid hex string.`);
  }

  const r = signature.slice(0, 66);
  const s = `0x${signature.slice(66, 130)}`;
  const vString = `0x${signature.slice(130, 132)}`;
  let v = Web3.utils.hexToNumber(vString);

  // ledger fix
  if (![27, 28].includes(v)) v += 27;

  return {
    r,
    s,
    v,
  };
};

const fixSignature = (signature: string) => {
  // split and stitch back to fix ledger issue
  const { r, s, v } = getSignatureParameters(signature);
  const vHex = Web3.utils.numberToHex(v);
  const newSignature = r + s.slice(2) + vHex.slice(2);

  return newSignature;
};

export const getBatchNonce = async (userWalletId: string, batchId: number) => {
  await waitUntilBiconomyReady();

  const getNonceFunc = async () => biconomyForwarderContract.methods.getNonce(userWalletId, batchId).call();
  const { result: nonce } = await exponentialBackOff(getNonceFunc);

  return nonce;
};

export const buildForwardTxRequest = ({
  from, to, gasLimit, batchId, batchNonce, data, deadline,
}: {
  from: string, to: string, gasLimit: number, batchId: number, batchNonce: number, data: string, deadline: number,
}): ForwardRequest => {
  const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
  const forwardTxRequest = {
    from,
    to,
    token: ZERO_ADDRESS,
    txGas: gasLimit,
    tokenGasPrice: '0',
    batchId: Number(batchId),
    batchNonce: Number(batchNonce),
    deadline: deadline || Math.floor(Date.now() / 1000 + 3600), // 1 hour
    data,
  };

  return forwardTxRequest;
};

export const getDataToSignForEIP712 = (request: ForwardRequest) => {
  const domainData = {
    name: config.BICONOMY_FORWARDER_CONTRACT.name,
    version: config.BICONOMY_FORWARDER_CONTRACT.version,
    salt: Web3.utils.padLeft(Web3.utils.numberToHex(config.MATIC_CHAIN_ID), 64),
    verifyingContract: config.BICONOMY_FORWARDER_CONTRACT.address,
  };

  const dataToSign = {
    types: {
      EIP712Domain: domainType,
      ERC20ForwardRequest: forwardRequestType,
    },
    domain: domainData,
    primaryType: 'ERC20ForwardRequest',
    message: request,
  };

  return dataToSign;
};

export const getDomainSeperator = () => {
  const domainData = {
    name: config.BICONOMY_FORWARDER_CONTRACT.name,
    version: config.BICONOMY_FORWARDER_CONTRACT.version,
    salt: Web3.utils.padLeft(Web3.utils.numberToHex(config.MATIC_CHAIN_ID), 64),
    verifyingContract: config.BICONOMY_FORWARDER_CONTRACT.address,
  };

  const domainSeparator = ethers.utils.keccak256(ethers.utils.defaultAbiCoder.encode([
    'bytes32',
    'bytes32',
    'bytes32',
    'address',
    'bytes32',
  ], [
    ethers.utils.id('EIP712Domain(string name,string version,address verifyingContract,bytes32 salt)'),
    ethers.utils.id(domainData.name),
    ethers.utils.id(domainData.version),
    domainData.verifyingContract,
    domainData.salt,
  ]));

  return domainSeparator;
};

/*
const getTransactionReceipt = async (txHash) => {
  const getTransactionReceiptFunc = async () => polygonWeb3.eth.getTransactionReceipt(txHash);

  const { result: receipt } = await exponentialBackOff(getTransactionReceiptFunc);

  return receipt;
};
*/

const retrieveTransactionHashData = async (txHash: string) => {
  const getMetaTxFunc = async () => axios.get('https://api.biconomy.io/api/v1/meta-tx/resubmitted', {
    params: {
      transactionHash: txHash,
      networkId: config.MATIC_CHAIN_ID,
    },
    headers: {
      'Content-Type': 'application/json;charset=utf-8',
    },
  });

  const { result: res } = await exponentialBackOff(getMetaTxFunc);

  const txHashData = res.data;
  if (txHashData.code === 200) {
    return txHashData;
  }

  throw new Error(
    'Transaction was not mined within 50 blocks, please make sure your transaction was properly sent. Be aware that it might still be mined!',
  );
};

const getBiconomyTransactionReceiptMined = async (
  txHash: string,
  startTime: moment.Moment,
  retryDuration: number,
  onTx: (txHash: string) => void,
  interval = 3000,
): Promise<any> => {
  if (typeof txHash !== 'string') {
    throw new Error(`Invalid Type: ${txHash}`);
  }

  let receipt = await getTransactionReceipt(txHash);

  const now = moment.utc();
  const duration = Math.ceil(
    moment.duration(now.diff(startTime)).asSeconds(),
  );

  if (receipt || duration >= retryDuration) { // get resubmitted transaction hash from biconomy
    // Sometimes receipt becomes success and then it changes to failure later, so we are checking the biconomy resubmitted status together.
    // When the biconomy server overhead happens, resubmitted status becomes CONFIRMED after minutes. Might be worth to check only when that happens.
    const txHashData = await retrieveTransactionHashData(txHash);
    const { newHash, newStatus } = txHashData.data;

    if (newHash !== txHash) {
      onTx(newHash);

      return getBiconomyTransactionReceiptMined(newHash, now, retryDuration, onTx, interval);
    }

    if (newStatus !== 'PENDING') {
      // get the final receipt again after it's confirmed or failed
      receipt = await getTransactionReceipt(txHash);
      if (receipt) {
        return receipt;
      }
    } else if (duration >= config.TRANSACTION_RECEIPT_TIMEOUT) {
      throw new Error(`Transaction was not mined within ${config.TRANSACTION_RECEIPT_TIMEOUT} seconds. Please try again.`);
    }
  }

  await sleep(interval);

  return getBiconomyTransactionReceiptMined(txHash, startTime, retryDuration, onTx, interval);
};

export const executeMetaTransaction = async (
  apiId: string,
  contract: Contract,
  userWalletId: string,
  forwardTxRequest: ForwardRequest,
  signature: string,
  domainSeparator: string,
  { onTx }: { onTx: (txHash: string) => void },
  gasLimit: number,
) => {
  try {
    const gasLimitA = Web3.utils.toBN(gasLimit || config.BICONOMY_CUSTOM_GAS_LIMIT);
    const newSignature = fixSignature(signature);

    log.info({
      func: 'executeMetaTransaction',
      userWalletId,
      signature,
      newSignature,
    }, 'executeMetaTransaction Start');

    const postMetaTxFunc = async () => axios.post('https://api.biconomy.io/api/v2/meta-tx/native', {
      apiId,
      from: userWalletId,
      to: contract.options.address,
      params: [forwardTxRequest, domainSeparator, newSignature],
      signatureType: 'EIP712_SIGN',
      gasLimit: Web3.utils.toHex(gasLimitA),
    }, {
      headers: {
        'x-api-key': config.BICONOMY_API_KEY,
        'Content-Type': 'application/json;charset=utf-8',
      },
    });

    const { result: res } = await exponentialBackOff(postMetaTxFunc);

    const { data } = res;

    log.info({
      func: 'executeMetaTransaction',
      userWalletId,
      signature,
      newSignature,
      data,
    }, 'executeMetaTransaction Response');

    if (data.code !== 200) {
      throw new Error(res.data.message || 'Please try again!');
    }

    const { txHash } = data;

    if (typeof onTx === 'function') {
      onTx(txHash);
    }
    const startTime = moment.utc();
    const receipt = await getBiconomyTransactionReceiptMined(txHash, startTime, data.retryDuration, onTx);

    log.info({
      func: 'executeMetaTransaction',
      userWalletId,
      signature,
      newSignature,
      data,
      receipt,
    }, 'executeMetaTransaction Receipt');

    return receipt;
  } catch (err) {
    log.error({
      func: 'executeMetaTransaction',
      userWalletId,
      signature,
      err,
    }, 'executeMetaTransaction Error');

    throw err;
  }
};

export const getGasPrice = async (web3: Web3) => {
  const getGasPriceFunc = async () => web3.eth.getGasPrice();
  const { result: gasPrice } = await exponentialBackOff(getGasPriceFunc);

  return gasPrice;
};

/*
const estimateGasLimit = async (
  contract,
  userWalletId,
  functionSignature,
  r,
  s,
  v,
) => {
  await waitUntilBiconomyReady();

  const estimateGasFunc = async () => contract.methods
    .executeMetaTransaction(userWalletId, functionSignature, r, s, v)
    .estimateGas({ from: userWalletId });
  const { result: gasLimit } = await exponentialBackOff(estimateGasFunc);

  return gasLimit;
};
*/

export const getSuccessfulTransactionHashAndReceipt = async (txHashes: string[]): Promise<{
  txHash: string,
  receipt: any,
}> => {
  for (let i = txHashes.length - 1; i >= 0; i -= 1) {
    const txHash = txHashes[i];
    const txHashData = await retrieveTransactionHashData(txHash);

    const { newStatus } = txHashData.data;
    // biconomy issue, sometimes newStatus is PENDING for the successful receipt - 0x68d79c5236aa782e30b02ccfe3e2644ff84859c49b3e4d9b3d167d69b1aa698c
    if (newStatus !== 'FAILED') {
      const receipt = await getTransactionReceipt(txHash);
      if (Number(receipt?.status)) {
        return {
          txHash,
          receipt,
        };
      }
    }
  }

  return null;
};

export const getPolygonWeb3 = () => polygonWeb3;

export const getEthWeb3 = () => ethWeb3;

export const getChickenContract = async () => {
  await waitUntilBiconomyReady();

  return chickenContract;
};

export const getRaceContract = async () => {
  await waitUntilBiconomyReady();

  return raceContract;
};

export const getBawkPresaleContract = async () => {
  await waitUntilBiconomyReady();

  return bawkPresaleContract;
};

export const getCoinPresaleContract = async () => {
  await waitUntilBiconomyReady();

  return coinPresaleContract;
};

export const getAdminSignerAddress = () => ({
  privateAddress: config.ADMIN_SIGNER_PRIVATE_ADDRESS,
  publicAddress: adminSignerWallet?.address,
});

export const getMarketplaceAdminSignerAddress = () => ({
  privateAddress: config.MARKETPLACE_ADMIN_SIGNER_PRIVATE_ADDRESS,
  publicAddress: marketplaceAdminSignerWallet?.address,
});

export const getWearablesOwnerAddress = () => ({
  privateAddress: config.WEARABLES_OWNER_PRIVATE_ADDRESS,
  publicAddress: wearablesOwnerWallet?.address,
});

export const getFusionAdminSignerAddress = () => ({
  privateAddress: config.FUSION_ADMIN_SIGNER_PRIVATE_ADDRESS,
  publicAddress: fusionAdminSignerWallet?.address,
});

export const getMultiCallProvider = () => multicallProvider;

export const getLandContract = async () => {
  await waitUntilBiconomyReady();

  return landContract;
};

export const getClothingContract = async () => {
  await waitUntilBiconomyReady();

  return clothingContract;
};

export const getCollectionManagerContract = async () => {
  await waitUntilBiconomyReady();

  return collectionManagerContract;
};

export const getMarketplaceContract = async () => {
  await waitUntilBiconomyReady();

  return marketplaceContract;
};

export const getWethContract = async () => {
  await waitUntilBiconomyReady();

  return wethContract;
};

export const getFusionContract = async () => {
  await waitUntilBiconomyReady();

  return fusionContract;
};

export const getChainLinkEthUsdContract = async () => {
  await waitUntilBiconomyReady();

  return chainLinkEthUsdContract;
};

export const getChickenStakingContract = async () => {
  await waitUntilBiconomyReady();

  return chickenStakingContract;
};

export const getBawkStakingContract = async () => {
  await waitUntilBiconomyReady();

  return bawkStakingContract;
};

export const getBawkEscrowContract = async () => {
  await waitUntilBiconomyReady();

  return bawkEscrowContract;
};

export const getBawkContract = async () => {
  await waitUntilBiconomyReady();

  return bawkContract;
};

const getAllContractMappings = async () => {
  await waitUntilBiconomyReady();

  const allContractMappings = [
    [ContractType.Race, raceContract],
    [ContractType.Marketplace, marketplaceContract],
    [ContractType.Fusion, fusionContract],
    [ContractType.Chicken, chickenContract],
    [ContractType.Clothing, clothingContract],
    [ContractType.Land, landContract],
    [ContractType.ChickenStaking, chickenStakingContract],
    [ContractType.BawkStaking, bawkStakingContract],
    [ContractType.BawkEscrow, bawkEscrowContract],
    [ContractType.Bawk, bawkContract],
  ];

  return allContractMappings;
};

const getContractMapping = async (contractAddress: string) => {
  const allContractMappings = await getAllContractMappings();

  return allContractMappings.find(
    (mapping) => toChecksumAddress(contractAddress) === toChecksumAddress((mapping[1] as Contract).options.address),
  );
};

export const getContractType = async (contractAddress: string) => {
  const contractMapping = await getContractMapping(contractAddress);
  return contractMapping && contractMapping[0] as ContractType;
};

export const getContractFromAddress = async (contractAddress: string): Promise<Contract> => {
  const contractMapping = await getContractMapping(contractAddress);
  return contractMapping && contractMapping[1] as Contract;
};

export const getContractAddressFromType = async (contractType: ContractType) => {
  const allContractMappings = await getAllContractMappings();

  const contractMapping = allContractMappings.find(
    (mapping) => contractType === mapping[0],
  );

  return contractMapping && (contractMapping[1] as Contract)?.options?.address;
};

export const isOwnerOfToken = async (userWalletId: string, nftContract: string, tokenId: number) => {
  const owners = await getOwnersForToken(nftContract, tokenId);
  return !!owners?.find((owner) => toChecksumAddress(owner) === toChecksumAddress(userWalletId));
};

export const getTransactionReceiptMined = async (
  assignmentModel: MarketplaceAssignment | FusionAssignment,
  startTime: moment.Moment,
  interval = 3000,
): Promise<any> => {
  await assignmentModel.reload();
  const { transactionHash } = assignmentModel;

  if (typeof transactionHash !== 'string') {
    throw new Error(`Invalid Type: ${transactionHash}`);
  }

  const now = moment.utc();
  const duration = Math.ceil(
    moment.duration(now.diff(startTime)).asSeconds(),
  );

  const receipt = await getTransactionReceipt(transactionHash);
  if (receipt) {
    return receipt;
  }

  if (duration >= config.TRANSACTION_RECEIPT_TIMEOUT) {
    throw new Error(`Transaction was not mined within ${config.TRANSACTION_RECEIPT_TIMEOUT} seconds. Please try again.`);
  }

  await sleep(interval);

  return getTransactionReceiptMined(assignmentModel, startTime, interval);
};

export const fromContractTimestampToDate = (timestamp: number) => moment.unix(timestamp).utc().toDate();

// Coupon Helpers
export const generateHashBuffer = (typesArray: string[], valueArray: any[]) => Buffer.from(ethers.utils.keccak256(
  ethers.utils.defaultAbiCoder.encode(
    typesArray,
    valueArray,
  ),
).replace('0x', ''), 'hex');

const serializeCoupon = (coupon: {
  v: number;
  r: Buffer;
  s: Buffer;
}) => ({
  r: ethUtil.bufferToHex(coupon.r),
  s: ethUtil.bufferToHex(coupon.s),
  v: coupon.v,
});

export const createCoupon = (hash: Buffer, signerPvtKey: Buffer) => serializeCoupon(ethUtil.ecsign(hash, signerPvtKey));

export const isAllTokensApproved = async (userWalletId: string, nftContract: string, operatorContract: string): Promise<boolean> => {
  const contract = await getContractFromAddress(nftContract);

  const isApprovedForAllFunc = async () => contract.methods.isApprovedForAll(userWalletId, operatorContract).call();
  const { result: isApproved } = await exponentialBackOff(isApprovedForAllFunc);

  return isApproved;
};

export const toChecksumAddress = (address: string) => Web3.utils.isAddress(address) && Web3.utils.toChecksumAddress(address);
export const isZeroAddress = (address: string) => toChecksumAddress(address) === toChecksumAddress(ZERO_ADDRESS);
export const isEaterAddress = (address: string) => toChecksumAddress(address) === toChecksumAddress(EATER_ADDRESS);
