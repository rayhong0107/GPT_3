import { analyzeWin, isTanyao } from './handAnalyzer';
import type { RuleMode, Tile } from './types';

export function scoreHand(hand: Tile[], ruleMode: RuleMode, ctx: { selfDraw: boolean; dealer: boolean; flowerCount?: number }) {
  const analysis = analyzeWin(hand, ruleMode);
  if (!analysis.canWin) return { valid: false, points: 0, yaku: ['未胡牌'] };
  const yaku: string[] = [];
  let points = 20;
  if (ctx.selfDraw) {
    yaku.push('自摸');
    points += 2;
  }
  if (ctx.dealer) {
    yaku.push('莊家');
    points += 1;
  }
  if (ruleMode === 'riichi' && isTanyao(hand)) {
    yaku.push('斷么九');
    points += 1;
  }
  if (ruleMode === 'taiwanese' && (ctx.flowerCount ?? 0) > 0) {
    yaku.push(`花牌x${ctx.flowerCount}`);
    points += ctx.flowerCount ?? 0;
  }
  return { valid: true, points, yaku, pattern: analysis.pattern };
}
