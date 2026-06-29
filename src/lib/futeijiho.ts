/**
 * 不定時法（季節で一刻の長さが変わる時法）。
 *
 * 昼（日の出＝明六つ → 日の入り＝暮六つ）を6等分、夜（暮六つ → 翌明六つ）を6等分する。
 * 夏は昼の一刻が長く、冬は短い。
 *
 * 鐘の数（数読み）は、刻の始まりに撞く鐘の回数：
 *   明六つ(6) 五つ(5) 四つ(4) 九つ(9) 八つ(8) 七つ(7) …昼
 *   暮六つ(6) 五つ(5) 四つ(4) 九つ(9) 八つ(8) 七つ(7) …夜
 * 九つは正午・真夜中の鐘。十二支とも対応する：
 *   明六つ=卯 / 九つ=午(正午) / 暮六つ=酉 / 九つ=子(真夜中)
 *
 * 純粋関数。日の出・日の入り（分）を渡せば検証できる。
 */

import { ZODIAC, SEGMENT_KANJI } from './wadokei'

/** 昼の各刻の呼び名（明六つ〜夕七つ） */
const DAY_NAMES = ['明六つ', '朝五つ', '昼四つ', '昼九つ', '昼八つ', '夕七つ'] as const
/** 夜の各刻の呼び名（暮六つ〜暁七つ） */
const NIGHT_NAMES = ['暮六つ', '宵五つ', '夜四つ', '夜九つ', '暁八つ', '暁七つ'] as const
/** 各刻の鐘の数（撞く回数） */
const BELLS = [6, 5, 4, 9, 8, 7] as const

export interface Futeijiho {
  /** 昼か夜か */
  isDay: boolean
  /** 昼/夜のなかの刻の番号 0〜5 */
  segmentIndex: number
  /** 0=子 … 11=亥 */
  zodiacIndex: number
  zodiac: string
  /** 刻のなかの四分割 0〜3 */
  quarterIndex: number
  quarterKanji: string
  /** 四分割の表記（例: 弐つ） */
  quarterName: string
  /** 鐘の数（4〜9） */
  bell: number
  /** 鐘の呼び名（例: 明六つ・昼八つ） */
  bellName: string
  /** 正午・真夜中（九つ）のときの注記。それ以外は null */
  note: '正午' | '真夜中' | null
  /** 十二支での読み（例: 申の刻 弐つ） */
  zodiacLabel: string
  /** 文字盤で点灯させるトークン一覧 */
  tokens: string[]
  /** その日の日の出（分） */
  sunriseMin: number
  /** その日の日の入り（分） */
  sunsetMin: number
}

export function getFuteijiho(
  date: Date,
  sunriseMin: number,
  sunsetMin: number,
): Futeijiho {
  const now = date.getHours() * 60 + date.getMinutes()

  let isDay: boolean
  let segmentIndex: number
  let frac: number // 刻のなかの進み（0〜1）

  if (now >= sunriseMin && now < sunsetMin) {
    // 昼
    isDay = true
    const kokuLen = (sunsetMin - sunriseMin) / 6
    const pos = (now - sunriseMin) / kokuLen
    segmentIndex = Math.min(5, Math.floor(pos))
    frac = pos - segmentIndex
  } else {
    // 夜（日の入り後 〜 翌日の出。日付をまたぐ）
    isDay = false
    const nightLen = 1440 - sunsetMin + sunriseMin
    const elapsed = now >= sunsetMin ? now - sunsetMin : now + (1440 - sunsetMin)
    const kokuLen = nightLen / 6
    const pos = elapsed / kokuLen
    segmentIndex = Math.min(5, Math.floor(pos))
    frac = pos - segmentIndex
  }

  // 十二支：昼は卯(3)から、夜は酉(9)から
  const zodiacIndex = isDay ? 3 + segmentIndex : (9 + segmentIndex) % 12
  const zodiac = ZODIAC[zodiacIndex]

  const quarterIndex = Math.min(3, Math.floor(frac * 4))
  const quarterKanji = SEGMENT_KANJI[quarterIndex]
  const quarterName = `${quarterKanji}つ`

  const bell = BELLS[segmentIndex]
  const bellName = (isDay ? DAY_NAMES : NIGHT_NAMES)[segmentIndex]
  const note: Futeijiho['note'] =
    segmentIndex === 3 ? (isDay ? '正午' : '真夜中') : null

  const tokens = [`z:${zodiac}`, 'koku', 'no', `seg:${quarterKanji}`, 'tsu']
  if (note) tokens.push('sei')

  return {
    isDay,
    segmentIndex,
    zodiacIndex,
    zodiac,
    quarterIndex,
    quarterKanji,
    quarterName,
    bell,
    bellName,
    note,
    zodiacLabel: `${zodiac}の刻 ${quarterName}`,
    tokens,
    sunriseMin,
    sunsetMin,
  }
}
