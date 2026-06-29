/**
 * 文字盤のテンプレート（9 列 × 8 行・横長）。
 *
 * - 固定マス（時刻）: 十二支・「の刻」・四分割の漢数字（一二三四）・つ・正・半。
 * - 数字盤（下部）: 大字 壱〜拾 ＋「時」。併記モードのとき現在の「時」を点灯する。
 *   ※四分割は一二三四、数字盤は大字壱〜拾で、字が重複しないようにしている。
 * - 飾りマス（slot=true）: layout.ts が熟語を散らして埋める。
 *
 * 時刻トークン:
 *   z:子 … z:亥   十二支
 *   koku「刻」/ no「の」/ seg:一…seg:四 四分割 / tsu「つ」/ sei「正」
 *   hr:壱 … hr:拾  数字盤の時（現在の「時」を点灯）
 *   ji「時」      数字盤の単位
 */

import { ZODIAC_TERMS, UNIT_TERMS, HOUR_TERMS, type Term } from './terms'

export interface TemplateCell {
  /** true なら飾りマス（layout で埋める） */
  slot: boolean
  /** 固定マスの文字 */
  char?: string
  /** 時計の点灯トークン */
  token?: string
  /** タップ時の解説（固定マスのうち解説を持つもの） */
  term?: Term
}

const SLOT: TemplateCell = { slot: true }

const zod = (i: number): TemplateCell => {
  const t = ZODIAC_TERMS[i]
  return { slot: false, char: t.word, token: t.token, term: t }
}

const unit = (word: string): TemplateCell => {
  const t = UNIT_TERMS.find((u) => u.word === word)!
  return { slot: false, char: t.word, token: t.token, term: t }
}

/** 「の」は文法上の助詞。点灯はするが解説対象にはしない。 */
const NO: TemplateCell = { slot: false, char: 'の', token: 'no' }

/** 数字盤の大字（現在の「時」を点灯。タップで意味も出る） */
const hr = (char: string): TemplateCell => {
  const t = HOUR_TERMS.find((h) => h.word === char)!
  return { slot: false, char, token: `hr:${char}`, term: t }
}
/** 数字盤の単位「時」 */
const JI: TemplateCell = (() => {
  const t = HOUR_TERMS.find((h) => h.word === '時')!
  return { slot: false, char: '時', token: 'ji', term: t }
})()

export const TEMPLATE: TemplateCell[][] = [
  [SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT],
  [zod(0), zod(1), zod(2), zod(3), zod(4), zod(5), zod(6), zod(7), zod(8)],
  [zod(9), zod(10), zod(11), NO, unit('刻'), SLOT, SLOT, SLOT, SLOT],
  [unit('一'), unit('二'), unit('三'), unit('四'), unit('つ'), unit('正'), unit('半'), SLOT, SLOT],
  [SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT],
  [SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT],
  [hr('壱'), hr('弐'), hr('参'), hr('肆'), hr('伍'), hr('陸'), hr('漆'), hr('捌'), hr('玖')],
  [hr('拾'), JI, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT],
]

/** 飾りマス（slot）の総数 */
export const SLOT_COUNT = TEMPLATE.flat().filter((c) => c.slot).length
