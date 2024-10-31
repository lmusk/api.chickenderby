export enum MarketplaceAssignmentType {
  CreateMarketItem = 'createMarketItem',
  EditMarketItem = 'editMarketItem',
  CancelMarketItem = 'cancelMarketItem',
  PurchaseMarketItem = 'purchaseMarketItem',

  MakeOffer = 'makeOffer',
  EditOffer = 'editOffer',
  FulfillOffer = 'fulfillOffer',
  CancelOrDeclineOffer = 'cancelOrDeclineOffer',
  AutoDeclineOffer = 'autoDeclineOffer',
  AutoCancelMarketItem = 'autoCancelMarketItem',

  // transfer on opensea
  Transfer = 'transfer',
}
