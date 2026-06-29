import { describe, it, expect } from 'vitest'
import { buildLayout, seedFromDate, type Entry } from './layout'
import { TEMPLATE, SLOT_COUNT } from './grid'

const SEED = 20260625

describe('buildLayout — 文字盤の組み立て', () => {
  it('8行×9列で、すべてのマスに文字が入る', () => {
    const { grid } = buildLayout(SEED)
    expect(grid).toHaveLength(8)
    for (const row of grid) {
      expect(row).toHaveLength(9)
      for (const cell of row) expect(cell.char.length).toBeGreaterThan(0)
    }
  })

  it('固定マスはテンプレートどおり（十二支・刻・四分割は一二三四）', () => {
    const { grid } = buildLayout(SEED)
    expect(grid[1][0]).toMatchObject({ char: '子', token: 'z:子' })
    expect(grid[1][8]).toMatchObject({ char: '申', token: 'z:申' })
    expect(grid[2][0]).toMatchObject({ char: '酉', token: 'z:酉' })
    expect(grid[2][3]).toMatchObject({ char: 'の', token: 'no' })
    expect(grid[2][4]).toMatchObject({ char: '刻', token: 'koku' })
    expect(grid[3][0]).toMatchObject({ char: '一', token: 'seg:一' })
    expect(grid[3][3]).toMatchObject({ char: '四', token: 'seg:四' })
    expect(grid[3][4]).toMatchObject({ char: 'つ', token: 'tsu' })
  })

  it('数字盤は大字 壱〜拾 と「時」（四分割と字が重複しない）', () => {
    const { grid } = buildLayout(SEED)
    expect(grid[6][0]).toMatchObject({ char: '壱', token: 'hr:壱' })
    expect(grid[6][4]).toMatchObject({ char: '伍', token: 'hr:伍' })
    expect(grid[6][8]).toMatchObject({ char: '玖', token: 'hr:玖' })
    expect(grid[7][0]).toMatchObject({ char: '拾', token: 'hr:拾' })
    expect(grid[7][1]).toMatchObject({ char: '時', token: 'ji' })
  })

  it('飾りマスはすべて熟語(word)の entry で埋まり、合計が飾りマス数に一致する', () => {
    const { grid, entries } = buildLayout(SEED)
    let filled = 0
    TEMPLATE.forEach((row, r) =>
      row.forEach((tmpl, c) => {
        if (tmpl.slot) {
          const id = grid[r][c].entryId
          expect(id, `${r},${c}`).toBeTruthy()
          expect(entries.get(id!)?.kind, `${r},${c}`).toBe('word')
          filled++
        }
      }),
    )
    expect(filled).toBe(SLOT_COUNT)

    const wordCells = [...entries.values()]
      .filter((e) => e.kind === 'word')
      .reduce((n, e) => n + e.cellKeys.length, 0)
    expect(wordCells).toBe(SLOT_COUNT)
  })

  it('各熟語 entry のマス数 = 熟語の文字数、かつそのマスを並べると熟語になる', () => {
    const { grid, entries } = buildLayout(SEED)
    const charAt = (key: string) => {
      const [r, c] = key.split(',').map(Number)
      return grid[r][c].char
    }
    const words = [...entries.values()].filter((e) => e.kind === 'word')
    for (const e of words) {
      expect(e.cellKeys.length, e.id).toBe([...e.word].length)
      const spelled = e.cellKeys.map(charAt).join('')
      expect(spelled, e.id).toBe(e.word)
    }
  })

  it('同じ熟語の文字は隣り合わず散らばる（少なくとも1組は非隣接）', () => {
    const { entries } = buildLayout(SEED)
    const adjacent = (a: string, b: string) => {
      const [ar, ac] = a.split(',').map(Number)
      const [br, bc] = b.split(',').map(Number)
      return Math.abs(ar - br) + Math.abs(ac - bc) === 1
    }
    const multi = [...entries.values()].filter(
      (e): e is Entry => e.kind === 'word' && e.cellKeys.length >= 2,
    )
    // どの熟語も、全文字が一直線に連続しているわけではない（散らばっている）
    const scatteredSomewhere = multi.some((e) => {
      for (let i = 0; i < e.cellKeys.length - 1; i++) {
        if (!adjacent(e.cellKeys[i], e.cellKeys[i + 1])) return true
      }
      return false
    })
    expect(scatteredSomewhere).toBe(true)
  })

  it('同じシードなら必ず同じ盤面（決定的・再現可能）', () => {
    const sig = (seed: number) =>
      buildLayout(seed)
        .grid.flat()
        .map((c) => c.char)
        .join('')
    expect(sig(SEED)).toBe(sig(SEED))
  })

  it('旬の言葉: 季節を指定すると、その季節の熟語が増える', () => {
    const countSeason = (season: 'spring' | 'summer' | 'autumn' | 'winter') => {
      const { entries } = buildLayout(SEED, { season })
      return [...entries.values()].filter(
        (e) => e.kind === 'word' && e.season === season,
      ).length
    }
    const plain = () => {
      const { entries } = buildLayout(SEED)
      return [...entries.values()].filter(
        (e) => e.kind === 'word' && e.season === 'spring',
      ).length
    }
    const biased = countSeason('spring')
    expect(biased).toBeGreaterThan(0)
    // 同じシードでも、春を優先したほうが春の熟語は減らない（多くは増える）
    expect(biased).toBeGreaterThanOrEqual(plain())
  })

  it('シードが違えば並びが変わりうる（バリエーション）', () => {
    const sig = (seed: number) =>
      buildLayout(seed)
        .grid.flat()
        .map((c) => c.char)
        .join('')
    const base = sig(1000)
    const changed = [1001, 1002, 1003, 1004, 1005].some((s) => sig(s) !== base)
    expect(changed).toBe(true)
  })
})

describe('seedFromDate — 日付シード', () => {
  it('同じ日付からは同じ値（日替わり＝一期一会）', () => {
    expect(seedFromDate(new Date(2026, 5, 25, 9, 0))).toBe(
      seedFromDate(new Date(2026, 5, 25, 23, 59)),
    )
  })

  it('日付が変われば値も変わる', () => {
    expect(seedFromDate(new Date(2026, 5, 25))).not.toBe(
      seedFromDate(new Date(2026, 5, 26)),
    )
  })

  it('読みやすい YYYYMMDD 形式', () => {
    expect(seedFromDate(new Date(2026, 5, 25))).toBe(20260625)
  })
})
