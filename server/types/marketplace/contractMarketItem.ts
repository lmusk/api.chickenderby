import { MarketplaceTradeType } from './marketplaceTradeType';

export interface ContractMarketItem {
  id: number;
  nftContract: string
  tokenId: number;
  seller: string;
  buyer: string;
  price: number;
  tradeType: MarketplaceTradeType,
  minimum: number;
  modifiedAt: Date;
  soldAt: Date;
  canceledAt: Date;
  expiresAt: Date;
}
