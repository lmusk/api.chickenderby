export interface ContractTradeOffer {
  id: number;
  marketItemId: number;
  offerMaker: string;
  nftContract: string;
  tokensAttached: number[],
  price: number;
  modifiedAt: Date;
  fulfilledAt: Date;
  canceledAt: Date;
  declinedAt: Date;
  expiresAt: Date;
}
