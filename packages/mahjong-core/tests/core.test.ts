import { describe, expect, it } from 'vitest';
import { analyzeWin, buildWall, createInitialGameState, hasKan, hasPon } from '../src/index';

const byName = (name: string, id: string) => ({ id, suit: name.includes('萬') ? 'man' as const : name.includes('筒') ? 'pin' as const : 'sou' as const, rank: Number(name[0]), copyIndex: 0 as const, displayName: name });

describe('mahjong core', () => {
  it('牌山生成數量正確', () => {
    expect(buildWall('riichi')).toHaveLength(136);
    expect(buildWall('taiwanese')).toHaveLength(144);
  });

  it('台麻發牌數正確', () => {
    const state = createInitialGameState('r', ['a', 'b', 'c', 'd'], 'taiwanese');
    expect(state.players[0].hand).toHaveLength(17);
    expect(state.players[1].hand).toHaveLength(16);
  });

  it('日麻發牌數正確', () => {
    const state = createInitialGameState('r', ['a', 'b', 'c', 'd'], 'riichi');
    expect(state.players[0].hand).toHaveLength(14);
    expect(state.players[1].hand).toHaveLength(13);
  });

  it('基本胡牌判斷', () => {
    const hand = [
      byName('1萬', '1'), byName('2萬', '2'), byName('3萬', '3'),
      byName('1筒', '4'), byName('2筒', '5'), byName('3筒', '6'),
      byName('4索', '7'), byName('5索', '8'), byName('6索', '9'),
      byName('7萬', '10'), byName('8萬', '11'), byName('9萬', '12'),
      byName('5筒', '13'), byName('5筒', '14')
    ];
    expect(analyzeWin(hand as any, 'riichi').canWin).toBe(true);
  });

  it('碰判斷與槓判斷', () => {
    const tile = byName('5萬', 't');
    const handPon = [byName('5萬', 'a'), byName('5萬', 'b')];
    const handKan = [byName('5萬', 'a'), byName('5萬', 'b'), byName('5萬', 'c')];
    expect(hasPon(handPon as any, tile as any)).toBe(true);
    expect(hasKan(handKan as any, tile as any)).toBe(true);
  });
});
