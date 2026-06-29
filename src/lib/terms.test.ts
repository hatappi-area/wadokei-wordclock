import { describe, it, expect } from 'vitest'
import { ALL_TERMS, WORD_TERMS, ZODIAC_TERMS, UNIT_TERMS, HOUR_TERMS } from './terms'

const len = (s: string) => [...s].length

describe('terms — 辞典の健全性', () => {
  it('id はすべて一意である', () => {
    const ids = ALL_TERMS.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('読み・意味・英訳がすべて埋まっている', () => {
    for (const t of ALL_TERMS) {
      expect(t.word.length, t.id).toBeGreaterThan(0)
      expect(t.reading.length, t.id).toBeGreaterThan(0)
      expect(t.meaning.length, t.id).toBeGreaterThan(0)
      expect(t.en.length, t.id).toBeGreaterThan(0)
    }
  })

  it('十二支は12、単位は8そろっている', () => {
    expect(ZODIAC_TERMS).toHaveLength(12)
    expect(UNIT_TERMS).toHaveLength(8)
  })

  it('言葉は1〜4文字で、長さ1/2/3/4のどれも存在する', () => {
    for (const t of WORD_TERMS) {
      expect(len(t.word), t.id).toBeGreaterThanOrEqual(1)
      expect(len(t.word), t.id).toBeLessThanOrEqual(4)
    }
    const lengths = new Set(WORD_TERMS.map((t) => len(t.word)))
    expect(lengths.has(1)).toBe(true)
    expect(lengths.has(2)).toBe(true)
    expect(lengths.has(3)).toBe(true)
    expect(lengths.has(4)).toBe(true)
  })

  it('数字盤の大字は壱〜拾＋時の11、すべて hr: / ji トークンと意味を持つ', () => {
    expect(HOUR_TERMS).toHaveLength(11)
    const words = HOUR_TERMS.map((t) => t.word).join('')
    expect(words).toBe('壱弐参肆伍陸漆捌玖拾時')
    for (const t of HOUR_TERMS) {
      expect(t.token, t.id).toBeTruthy()
      expect(t.meaning.length, t.id).toBeGreaterThan(0)
    }
  })

  it('十二支・単位の固定マスには点灯トークンがある（半を除く）', () => {
    for (const t of ZODIAC_TERMS) expect(t.token, t.id).toBeTruthy()
    for (const t of UNIT_TERMS) {
      if (t.word === '半') continue
      expect(t.token, t.id).toBeTruthy()
    }
  })
})
