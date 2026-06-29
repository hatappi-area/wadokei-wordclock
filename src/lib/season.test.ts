import { describe, it, expect } from 'vitest'
import { seasonOf } from './season'

const s = (m: number, d: number) => seasonOf(new Date(2026, m - 1, d))

describe('seasonOf — 四立を境にした季節', () => {
  it('立春(2/4)〜は春', () => {
    expect(s(2, 4)).toBe('spring')
    expect(s(3, 20)).toBe('spring')
    expect(s(5, 4)).toBe('spring')
  })
  it('立夏(5/5)〜は夏', () => {
    expect(s(5, 5)).toBe('summer')
    expect(s(7, 1)).toBe('summer')
    expect(s(8, 6)).toBe('summer')
  })
  it('立秋(8/7)〜は秋', () => {
    expect(s(8, 7)).toBe('autumn')
    expect(s(10, 1)).toBe('autumn')
    expect(s(11, 6)).toBe('autumn')
  })
  it('立冬(11/7)〜立春前は冬（年をまたぐ）', () => {
    expect(s(11, 7)).toBe('winter')
    expect(s(12, 31)).toBe('winter')
    expect(s(1, 15)).toBe('winter')
    expect(s(2, 3)).toBe('winter')
  })
})
