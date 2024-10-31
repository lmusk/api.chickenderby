export enum FusionAlphaTrait {
  Heritage = 'heritage',
  Perfection = 'perfection',
  Talent = 'talent',
  Stripes = 'stripes',
}

export enum FusionBetaTrait {
  BaseBody = 'baseBody',
  BeakColor = 'beakColor',
  BeakAccessory = 'beakAccessory',
  CombWattleColor = 'combWattleColor',
  EyesType = 'eyesType',
  Gender = 'gender',
  Legs = 'legs',
}

export enum FusionGammaTrait {
  DistancePreference = 'distancePreference',
  TalentPreference = 'talentPreference',
  TerrainPreference = 'terrainPreference',
  Consistency = 'consistency',
}

interface FusionAlphaLockedTrait {
  chickenId: number;
  trait: FusionAlphaTrait;
}

interface FusionBetaLockedTrait {
  chickenId: number;
  trait: FusionBetaTrait;
}

interface FusionGammaLockedTrait {
  chickenId: number;
  trait: FusionGammaTrait;
}

export interface FusionLockedTraits {
  alpha?: FusionAlphaLockedTrait;
  beta?: FusionBetaLockedTrait;
  gamma?: FusionGammaLockedTrait;
}
