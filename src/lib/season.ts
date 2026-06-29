/**
 * 季節の判定（二十四節気の「四立」を境にする）。
 *
 * 立春(2/4)・立夏(5/5)・立秋(8/7)・立冬(11/7) を境に、春・夏・秋・冬を分ける。
 * 盤面の「旬の言葉」連動に用いる純粋関数。
 */

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

export const SEASON_LABEL: Record<Season, string> = {
  spring: '春',
  summer: '夏',
  autumn: '秋',
  winter: '冬',
}

export const SEASON_LABEL_EN: Record<Season, string> = {
  spring: 'Spring',
  summer: 'Summer',
  autumn: 'Autumn',
  winter: 'Winter',
}

/** その日の季節を返す（四立を境とする近似） */
export function seasonOf(date: Date): Season {
  const md = (date.getMonth() + 1) * 100 + date.getDate()
  if (md >= 204 && md <= 504) return 'spring' // 立春 2/4 〜
  if (md >= 505 && md <= 806) return 'summer' // 立夏 5/5 〜
  if (md >= 807 && md <= 1106) return 'autumn' // 立秋 8/7 〜
  return 'winter' // 立冬 11/7 〜 立春前日
}
