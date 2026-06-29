import { describe, it, expect } from 'vitest'
import { getFuteijiho } from './futeijiho'

const at = (h: number, m: number) => new Date(2026, 2, 20, h, m, 0)

// 春分ごろ＝昼夜ほぼ等分（日の出6:00・日の入り18:00）。一刻は約2時間。
const SR = 6 * 60
const SS = 18 * 60

describe('getFuteijiho — 昼夜等分のとき（≈春分）', () => {
  it('日の出は明六つ・卯の刻', () => {
    const f = getFuteijiho(at(6, 0), SR, SS)
    expect(f.bellName).toBe('明六つ')
    expect(f.bell).toBe(6)
    expect(f.zodiac).toBe('卯')
    expect(f.isDay).toBe(true)
  })

  it('正午は昼九つ・午の刻・正午の注記', () => {
    const f = getFuteijiho(at(12, 0), SR, SS)
    expect(f.bellName).toBe('昼九つ')
    expect(f.bell).toBe(9)
    expect(f.zodiac).toBe('午')
    expect(f.note).toBe('正午')
  })

  it('昼八つはおやつ時（午後2時ごろ・未の刻）', () => {
    const f = getFuteijiho(at(14, 0), SR, SS)
    expect(f.bellName).toBe('昼八つ')
    expect(f.bell).toBe(8)
    expect(f.zodiac).toBe('未')
  })

  it('日の入りは暮六つ・酉の刻', () => {
    const f = getFuteijiho(at(18, 0), SR, SS)
    expect(f.bellName).toBe('暮六つ')
    expect(f.isDay).toBe(false)
    expect(f.zodiac).toBe('酉')
  })

  it('真夜中は夜九つ・子の刻・真夜中の注記', () => {
    const f = getFuteijiho(at(0, 0), SR, SS)
    expect(f.bellName).toBe('夜九つ')
    expect(f.zodiac).toBe('子')
    expect(f.note).toBe('真夜中')
  })

  it('未明は暁の刻（3時ごろ＝暁八つ・丑）', () => {
    const f = getFuteijiho(at(3, 0), SR, SS)
    expect(f.bellName).toBe('暁八つ')
    expect(f.zodiac).toBe('丑')
    expect(f.isDay).toBe(false)
  })

  it('四分割（刻のなかの進み）が出る', () => {
    // 6:00開始の卯の刻。一刻=120分。6:45は45分=2つ目の四半（弐つ）
    expect(getFuteijiho(at(6, 45), SR, SS).quarterName).toBe('弐つ')
    expect(getFuteijiho(at(6, 0), SR, SS).quarterName).toBe('壱つ')
  })

  it('点灯トークンに十二支・四分割・刻が含まれる', () => {
    const f = getFuteijiho(at(14, 0), SR, SS)
    expect(f.tokens).toEqual(
      expect.arrayContaining(['z:未', 'koku', 'no', 'tsu', `seg:${f.quarterKanji}`]),
    )
  })
})

describe('getFuteijiho — 季節で一刻の長さが変わる', () => {
  it('夏（昼が長い）の昼の一刻は2時間より長い', () => {
    // 夏至ごろ：日の出4:30・日の入り19:00 → 昼870分/6=145分
    const sr = 4 * 60 + 30
    const ss = 19 * 60
    // 正午すぎでも午（昼九つ）。昼の刻が長いので範囲が広い
    const noon = getFuteijiho(new Date(2026, 5, 21, 12, 0), sr, ss)
    expect(noon.zodiac).toBe('午')
    expect(noon.bellName).toBe('昼九つ')
    // 一刻=145分なので、13:00もまだ午（定時法なら未）
    const after = getFuteijiho(new Date(2026, 5, 21, 13, 30), sr, ss)
    expect(after.zodiac).toBe('午')
  })
})
