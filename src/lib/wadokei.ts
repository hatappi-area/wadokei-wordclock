/**
 * 和時計（十二支の不定時法）の時刻表現ロジック。
 *
 * 仕様:
 * - 十二支の刻（二時間制）を軸にする。
 *     子の刻 23:00〜00:59 / 丑の刻 01:00〜02:59 / 寅の刻 03:00〜04:59 ...
 * - 各刻をさらに4分割（各約30分）し「一つ・二つ・三つ・四つ」で細分する。
 *     例: 丑01:00〜01:29＝丑一つ、01:30〜01:59＝丑二つ、
 *         02:00〜02:29＝丑三つ、02:30〜02:59＝丑四つ
 * - 表示は【十二支＋の刻＋○つ】（例「申の刻 二つ」）。
 * - 正子（0時頃）・正午（12時頃）は特別表示にできる。
 *
 * 純粋関数として切り出してあるため、Date を渡せばテストできる。
 */

/** 十二支（子から始まる） */
export const ZODIAC = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const
export type Zodiac = (typeof ZODIAC)[number]

/** 十二支の読み（参考・将来の拡張用） */
export const ZODIAC_READING: Record<Zodiac, string> = {
  子: 'ね', 丑: 'うし', 寅: 'とら', 卯: 'う', 辰: 'たつ', 巳: 'み',
  午: 'うま', 未: 'ひつじ', 申: 'さる', 酉: 'とり', 戌: 'いぬ', 亥: 'い',
}

/**
 * 刻の4分割（一つ〜四つ）。
 * 「丑三つ時」のように、四分割は通常の漢数字で表す。
 * （大字 壱〜拾 は下部の数字盤＝「時」に使い、字が重ならないようにする）
 */
export const SEGMENT_KANJI = ['一', '二', '三', '四'] as const
export type SegmentKanji = (typeof SEGMENT_KANJI)[number]

const MINUTES_PER_DAY = 24 * 60
const MINUTES_PER_KOKU = 120
const MINUTES_PER_SEGMENT = 30
/** 子の刻の開始（23:00）を一日の起点とするためのオフセット（分） */
const KOKU_ORIGIN_MINUTES = 23 * 60

export interface Wadokei {
  /** 0=子 … 11=亥 */
  zodiacIndex: number
  /** 十二支の漢字（例: 申） */
  zodiac: Zodiac
  /** 0=一つ … 3=四つ */
  segmentIndex: number
  /** 区切りの漢数字（例: 二） */
  segmentKanji: SegmentKanji
  /** 区切りの表記（例: 二つ） */
  segmentName: string
  /** 正子（0時頃）か */
  isShoshi: boolean
  /** 正午（12時頃）か */
  isShogo: boolean
  /** 正子・正午のときの特別表記（それ以外は null） */
  special: '正子' | '正午' | null
  /** 和時計表記（例: 申の刻 二つ） */
  label: string
  /** 現代時刻の和文表記（例: 午後3時20分） */
  modern: string
  /** 現代時刻を大字の漢数字で（例: 午後 参時 弐拾分） */
  modernDaiji: string
  /** 文字盤で点灯させるトークン一覧 */
  tokens: string[]
}

/**
 * Date から和時計の刻を求める。
 */
export function getWadokei(date: Date): Wadokei {
  const hours = date.getHours()
  const mins = date.getMinutes()
  const minutesOfDay = hours * 60 + mins

  // 子の刻（23:00）を 0 とした経過分に変換する。
  const adjusted = (minutesOfDay - KOKU_ORIGIN_MINUTES + MINUTES_PER_DAY) % MINUTES_PER_DAY

  const zodiacIndex = Math.floor(adjusted / MINUTES_PER_KOKU)
  const segmentIndex = Math.floor((adjusted % MINUTES_PER_KOKU) / MINUTES_PER_SEGMENT)

  const zodiac = ZODIAC[zodiacIndex]
  const segmentKanji = SEGMENT_KANJI[segmentIndex]
  const segmentName = `${segmentKanji}つ`

  // 正子: 23:45〜00:14 / 正午: 11:45〜12:14（前後15分の窓）
  const isShoshi = minutesOfDay >= 23 * 60 + 45 || minutesOfDay <= 14
  const isShogo = minutesOfDay >= 11 * 60 + 45 && minutesOfDay <= 12 * 60 + 14
  const special: Wadokei['special'] = isShoshi ? '正子' : isShogo ? '正午' : null

  const label = `${zodiac}の刻 ${segmentName}`

  const modern = toModernLabel(hours, mins)
  const modernDaiji = toDaijiTime(hours, mins)

  const tokens = [`z:${zodiac}`, 'koku', 'no', `seg:${segmentKanji}`, 'tsu']
  if (special) tokens.push('sei')

  return {
    zodiacIndex,
    zodiac,
    segmentIndex,
    segmentKanji,
    segmentName,
    isShoshi,
    isShogo,
    special,
    label,
    modern,
    modernDaiji,
    tokens,
  }
}

/**
 * 現代時刻を「午前/午後 ○時○分」の和文に整形する。
 * 0時/12時はそれぞれ「午前0時」「午後0時」と表記する。
 */
export function toModernLabel(hours: number, mins: number): string {
  const ampm = hours < 12 ? '午前' : '午後'
  const h12 = hours % 12 === 0 ? 0 : hours % 12
  return `${ampm}${h12}時${mins}分`
}

/**
 * 大字（だいじ）の漢数字。0〜10。
 *   零壱弐参肆伍陸漆捌玖拾
 */
export const DAIJI_DIGITS = ['零', '壱', '弐', '参', '肆', '伍', '陸', '漆', '捌', '玖', '拾'] as const

/**
 * 0〜59 の整数を大字で表す。
 *   0→零 / 10→拾 / 15→拾伍 / 20→弐拾 / 25→弐拾伍 / 59→伍拾玖
 */
export function daijiNumber(n: number): string {
  if (n <= 10) return DAIJI_DIGITS[n]
  const tens = Math.floor(n / 10)
  const units = n % 10
  const tensStr = tens === 1 ? '拾' : `${DAIJI_DIGITS[tens]}拾`
  return units === 0 ? tensStr : `${tensStr}${DAIJI_DIGITS[units]}`
}

/**
 * 数字盤で現在の「時」を点灯させるトークン。
 * 12時制（0時・12時＝拾弐）。11時＝拾＋壱、12時＝拾＋弐。「時」は常に点灯。
 *   例: 15時 → ['ji','hr:参'] / 23時 → ['ji','hr:拾','hr:壱']
 */
export function hourTokens(hours: number): string[] {
  let h = hours % 12
  if (h === 0) h = 12
  const tokens = ['ji']
  if (h <= 10) {
    tokens.push(`hr:${DAIJI_DIGITS[h]}`)
  } else {
    tokens.push('hr:拾', `hr:${DAIJI_DIGITS[h - 10]}`)
  }
  return tokens
}

/**
 * 現代時刻を大字の漢数字で整形する（例: 午後 参時 弐拾分）。
 * 0分は「丁度」と表す。0時/12時は「零時」。
 */
export function toDaijiTime(hours: number, mins: number): string {
  const ampm = hours < 12 ? '午前' : '午後'
  const hourStr = daijiNumber(hours % 12)
  const minStr = mins === 0 ? '丁度' : `${daijiNumber(mins)}分`
  return `${ampm} ${hourStr}時 ${minStr}`
}
