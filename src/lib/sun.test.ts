import { describe, it, expect } from 'vitest'
import { getSunTimes, dayOfYear, TOKYO } from './sun'

const JST = 9
// 東京の日の出/日の入りで検証（分オーダーの近似なので幅を持たせる）
const sun = (y: number, m: number, d: number) =>
  getSunTimes(new Date(y, m - 1, d), TOKYO.lat, TOKYO.lon, JST)
const near = (actual: number, expected: number, tol = 20) =>
  Math.abs(actual - expected) <= tol

describe('dayOfYear', () => {
  it('1月1日は1、12月31日は365前後', () => {
    expect(dayOfYear(2026, 1, 1)).toBe(1)
    expect(dayOfYear(2026, 12, 31)).toBe(365)
  })
})

describe('getSunTimes — 東京', () => {
  it('夏至ごろ（6/21）は日の出4:25・日の入り19:00あたり', () => {
    const s = sun(2026, 6, 21)
    expect(near(s.sunriseMin, 4 * 60 + 25), `sunrise=${s.sunriseMin}`).toBe(true)
    expect(near(s.sunsetMin, 19 * 60), `sunset=${s.sunsetMin}`).toBe(true)
  })

  it('冬至ごろ（12/22）は日の出6:47・日の入り16:32あたり', () => {
    const s = sun(2026, 12, 22)
    expect(near(s.sunriseMin, 6 * 60 + 47), `sunrise=${s.sunriseMin}`).toBe(true)
    expect(near(s.sunsetMin, 16 * 60 + 32), `sunset=${s.sunsetMin}`).toBe(true)
  })

  it('夏は昼が長く、冬は昼が短い', () => {
    const summer = sun(2026, 6, 21)
    const winter = sun(2026, 12, 22)
    const dayLen = (s: { sunriseMin: number; sunsetMin: number }) =>
      s.sunsetMin - s.sunriseMin
    expect(dayLen(summer)).toBeGreaterThan(dayLen(winter))
    // 夏至の昼は14時間超、冬至は10時間台前半
    expect(dayLen(summer)).toBeGreaterThan(14 * 60)
    expect(dayLen(winter)).toBeLessThan(11 * 60)
  })

  it('日本では polar にならない', () => {
    expect(sun(2026, 6, 21).polar).toBe(false)
    expect(sun(2026, 12, 22).polar).toBe(false)
  })
})
