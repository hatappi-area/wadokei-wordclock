import { describe, it, expect } from 'vitest'
import { bellForZodiac, BELL_BY_ZODIAC } from './bell'

describe('bellForZodiac — 刻ごとの鐘の数', () => {
  it('子=9・午=9（正午/真夜中）から、丑寅…と下って巳=4', () => {
    expect(bellForZodiac(0)).toBe(9) // 子
    expect(bellForZodiac(1)).toBe(8) // 丑
    expect(bellForZodiac(2)).toBe(7) // 寅
    expect(bellForZodiac(3)).toBe(6) // 卯（明六つ）
    expect(bellForZodiac(4)).toBe(5) // 辰
    expect(bellForZodiac(5)).toBe(4) // 巳
    expect(bellForZodiac(6)).toBe(9) // 午（正午）
    expect(bellForZodiac(9)).toBe(6) // 酉（暮六つ）
    expect(bellForZodiac(11)).toBe(4) // 亥
  })

  it('数は4〜9の範囲に収まる', () => {
    for (const n of BELL_BY_ZODIAC) {
      expect(n).toBeGreaterThanOrEqual(4)
      expect(n).toBeLessThanOrEqual(9)
    }
  })

  it('範囲外の番号も巡回して扱う', () => {
    expect(bellForZodiac(12)).toBe(bellForZodiac(0))
    expect(bellForZodiac(-1)).toBe(bellForZodiac(11))
  })
})
