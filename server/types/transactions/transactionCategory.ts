export enum TransactionCategory {
  // For migration of old categories
  EntryFee = 'entryFee',
  Payout = 'payout',

  // New categories
  RaceEnter = 'raceEnter',
  RacePayout = 'racePayout',
  RacePayoutFee = 'racePayoutFee',
  RacePayoutBawk = 'racePayoutBawk',

  LandMintFee = 'landMintFee',

  MarketplacePurchase = 'marketplacePurchase',
  MarketplacePurchaseFee = 'marketplacePurchaseFee',
  MarketplaceFulfillOffer = 'marketplaceFulfillOffer',
  MarketplaceFulfillOfferFee = 'marketplaceFulfillOfferFee',

  SerumMintFee = 'serumMintFee',

  BawkStakingStake = 'bawk-staking-stake',
  BawkStakingUnstake = 'bawk-staking-unstake',
  BawkStakingClaim = 'bawk-staking-claim',
  CoinPresale = 'coin-presale',

  Fuse = 'fuse',
  Breed = 'breed',
}
