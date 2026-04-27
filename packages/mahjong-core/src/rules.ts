import type { RuleConfig, RuleMode } from './types';

export const getRuleConfig = (ruleMode: RuleMode): RuleConfig => {
  if (ruleMode === 'taiwanese') {
    return { initialHand: 16, dealerStartHand: 17, meldCount: 5, useFlowers: true };
  }
  return { initialHand: 13, dealerStartHand: 14, meldCount: 4, useFlowers: false };
};
