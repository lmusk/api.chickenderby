import { ChickenWattleColor } from './chickenWattleColor';

export enum ChickenCombColorAdditional {
  Studs = 'Studs',
}

export type ChickenCombColor = ChickenWattleColor | ChickenCombColorAdditional;
