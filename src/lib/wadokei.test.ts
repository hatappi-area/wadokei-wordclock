import { describe, it, expect } from 'vitest'
import { getWadokei, toModernLabel, daijiNumber, toDaijiTime, hourTokens } from './wadokei'

/** ローカル時刻の Date を作るヘルパ（その日の日付は判定に影響しない） */
const at = (h: number, m: number) => new Date(2024, 0, 15, h, m, 0)

describe('getWadokei — 十二支の刻の境界', () => {
  it('子の刻は 23:00〜00:59', () => {
    expect(getWadokei(at(23, 0)).zodiac).toBe('子')
    expect(getWadokei(at(23, 59)).zodiac).toBe('子')
    expect(getWadokei(at(0, 0)).zodiac).toBe('子')
    expect(getWadokei(at(0, 59)).zodiac).toBe('子')
  })

  it('丑の刻は 01:00〜02:59', () => {
    expect(getWadokei(at(1, 0)).zodiac).toBe('丑')
    expect(getWadokei(at(2, 59)).zodiac).toBe('丑')
  })

  it('各刻の開始時刻が正しい十二支になる', () => {
    const starts: Array<[number, string]> = [
      [23, '子'], [1, '丑'], [3, '寅'], [5, '卯'], [7, '辰'], [9, '巳'],
      [11, '午'], [13, '未'], [15, '申'], [17, '酉'], [19, '戌'], [21, '亥'],
    ]
    for (const [h, z] of starts) {
      expect(getWadokei(at(h, 0)).zodiac).toBe(z)
    }
  })
})

describe('getWadokei — 刻の4分割（一つ〜四つ）', () => {
  it('丑の刻の4分割が仕様どおり（大字 壱弐参肆）', () => {
    expect(getWadokei(at(1, 0)).segmentName).toBe('壱つ')   // 01:00〜01:29
    expect(getWadokei(at(1, 29)).segmentName).toBe('壱つ')
    expect(getWadokei(at(1, 30)).segmentName).toBe('弐つ')   // 01:30〜01:59
    expect(getWadokei(at(1, 59)).segmentName).toBe('弐つ')
    expect(getWadokei(at(2, 0)).segmentName).toBe('参つ')    // 02:00〜02:29
    expect(getWadokei(at(2, 29)).segmentName).toBe('参つ')
    expect(getWadokei(at(2, 30)).segmentName).toBe('肆つ')   // 02:30〜02:59
    expect(getWadokei(at(2, 59)).segmentName).toBe('肆つ')
  })

  it('「丑三つ時」（午前2〜2時半）が正しく出る', () => {
    const w = getWadokei(at(2, 15))
    expect(w.zodiac).toBe('丑')
    expect(w.segmentName).toBe('参つ')
    expect(w.label).toBe('丑の刻 参つ')
  })
})

describe('getWadokei — ラベルとトークン', () => {
  it('申の刻 弐つ（15:30〜15:59）', () => {
    const w = getWadokei(at(15, 45))
    expect(w.label).toBe('申の刻 弐つ')
    expect(w.tokens).toEqual(
      expect.arrayContaining(['z:申', 'koku', 'no', 'seg:弐', 'tsu']),
    )
  })

  it('日付をまたいでも子の刻として扱う', () => {
    expect(getWadokei(at(0, 30)).zodiac).toBe('子')
    // 子の刻は23:00開始。23:00=壱つ/23:30=弐つ/00:00=参つ/00:30=肆つ
    expect(getWadokei(at(0, 30)).segmentName).toBe('肆つ')
  })
})

describe('getWadokei — 正子・正午の特別表示', () => {
  it('正子は 23:45〜00:14', () => {
    expect(getWadokei(at(23, 45)).special).toBe('正子')
    expect(getWadokei(at(0, 0)).special).toBe('正子')
    expect(getWadokei(at(0, 14)).special).toBe('正子')
    expect(getWadokei(at(0, 15)).special).toBeNull()
    expect(getWadokei(at(23, 44)).special).toBeNull()
  })

  it('正午は 11:45〜12:14', () => {
    expect(getWadokei(at(11, 45)).special).toBe('正午')
    expect(getWadokei(at(12, 0)).special).toBe('正午')
    expect(getWadokei(at(12, 14)).special).toBe('正午')
    expect(getWadokei(at(12, 15)).special).toBeNull()
  })

  it('特別表示のとき sei トークンが点灯する', () => {
    expect(getWadokei(at(12, 0)).tokens).toContain('sei')
    expect(getWadokei(at(15, 0)).tokens).not.toContain('sei')
  })
})

describe('toModernLabel — 現代時刻の和文', () => {
  it('午前・午後を正しく付ける', () => {
    expect(toModernLabel(0, 20)).toBe('午前0時20分')
    expect(toModernLabel(9, 5)).toBe('午前9時5分')
    expect(toModernLabel(12, 0)).toBe('午後0時0分')
    expect(toModernLabel(15, 20)).toBe('午後3時20分')
    expect(toModernLabel(23, 59)).toBe('午後11時59分')
  })
})

describe('daijiNumber — 大字の漢数字（0〜59）', () => {
  it('0〜10', () => {
    const expected = ['零', '壱', '弐', '参', '肆', '伍', '陸', '漆', '捌', '玖', '拾']
    expected.forEach((kanji, n) => expect(daijiNumber(n)).toBe(kanji))
  })

  it('11〜59 の位取り', () => {
    expect(daijiNumber(11)).toBe('拾壱')
    expect(daijiNumber(15)).toBe('拾伍')
    expect(daijiNumber(20)).toBe('弐拾')
    expect(daijiNumber(25)).toBe('弐拾伍')
    expect(daijiNumber(30)).toBe('参拾')
    expect(daijiNumber(48)).toBe('肆拾捌')
    expect(daijiNumber(59)).toBe('伍拾玖')
  })
})

describe('toDaijiTime — 現代時刻を大字で', () => {
  it('時・分を大字で表す', () => {
    expect(toDaijiTime(15, 20)).toBe('午後 参時 弐拾分')
    expect(toDaijiTime(9, 5)).toBe('午前 玖時 伍分')
    expect(toDaijiTime(23, 59)).toBe('午後 拾壱時 伍拾玖分')
    expect(toDaijiTime(18, 47)).toBe('午後 陸時 肆拾漆分')
  })

  it('0分は「丁度」、0時/12時は「零時」', () => {
    expect(toDaijiTime(16, 0)).toBe('午後 肆時 丁度')
    expect(toDaijiTime(0, 0)).toBe('午前 零時 丁度')
    expect(toDaijiTime(12, 0)).toBe('午後 零時 丁度')
    expect(toDaijiTime(0, 30)).toBe('午前 零時 参拾分')
  })
})

describe('hourTokens — 数字盤の「時」の点灯', () => {
  it('1〜10時は単独、11・12時は拾と合わせる', () => {
    expect(hourTokens(15)).toEqual(['ji', 'hr:参']) // 午後3時
    expect(hourTokens(9)).toEqual(['ji', 'hr:玖'])
    expect(hourTokens(10)).toEqual(['ji', 'hr:拾']) // 午前10時
    expect(hourTokens(22)).toEqual(['ji', 'hr:拾']) // 午後10時 = 拾
  })

  it('11時=拾壱、12時/0時=拾弐（12時制）', () => {
    expect(hourTokens(11)).toEqual(['ji', 'hr:拾', 'hr:壱'])
    expect(hourTokens(23)).toEqual(['ji', 'hr:拾', 'hr:壱'])
    expect(hourTokens(12)).toEqual(['ji', 'hr:拾', 'hr:弐'])
    expect(hourTokens(0)).toEqual(['ji', 'hr:拾', 'hr:弐'])
  })

  it('「時」は常に点灯する', () => {
    for (let h = 0; h < 24; h++) expect(hourTokens(h)).toContain('ji')
  })
})
