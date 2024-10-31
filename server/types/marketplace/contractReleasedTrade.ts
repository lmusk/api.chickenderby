export interface ContractReleasedTrade {
  id: number;
  tradeOfferId: number;
  nftContract: string;
  tokenId: number;
  seller: string;
  buyer: string;
  price: number;
  offeredNftContract: string;
  tokensAttached: number[];
  marketFee: number;
  timestamp: Date;
}
