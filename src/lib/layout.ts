/**
 * 文字盤レイアウトの組み立て。
 *
 * 固定マス（十二支・大字など）はテンプレートのまま 1 文字ずつ。
 * 飾りマスには 2〜4 文字の熟語を「決定的に」敷き、各熟語の文字は盤面に
 * バラバラに散らす。同じ熟語に属する文字は同じ entryId を持ち、どれか 1 文字を
 * タップすると一斉に灯る。
 *
 * 既定のシードは「その日の日付」。同じ日は同じ盤面（一期一会）。
 */

import { TEMPLATE } from './grid'
import { WORD_TERMS, type Term, type TermKind } from './terms'
import type { Season } from './season'

export interface LayoutOptions {
  /** 指定すると、その季節の熟語を優先して配置する（旬の言葉） */
  season?: Season
}

export interface RenderCell {
  char: string
  /** 時計の点灯トークン */
  token?: string
  /** タップで灯る単位（固定1字＝そのid、熟語＝そのインスタンスid） */
  entryId?: string
}

/** タップで開く「ひとまとまり」。熟語なら複数マスにまたがる。 */
export interface Entry {
  id: string
  kind: TermKind
  word: string
  reading: string
  meaning: string
  en: string
  /** 旬の季節（熟語のみ） */
  season?: Season
  /** この entry が占めるマス（"row,col"）。熟語は散らばる。 */
  cellKeys: string[]
}

export interface Layout {
  grid: RenderCell[][]
  entries: Map<string, Entry>
}

/** 決定的な擬似乱数（mulberry32）。同じ seed なら同じ結果。 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Fisher–Yates シャッフル（rng を注入。非破壊） */
function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** その日のローカル日付から安定したシードを作る（例: 2026-06-25 → 20260625） */
export function seedFromDate(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
}

/**
 * total（飾りマス数）を 1〜4 の和に分解する。
 * 長い語をやや優先しつつ、一字の言葉も時おり混ぜ、必ず total ちょうどに収める。
 * （1 が使えるので「残り1」で詰まることはない）
 */
function composeLengths(total: number, rng: () => number): number[] {
  const weight: Record<number, number> = { 4: 4, 3: 3, 2: 2, 1: 1 }
  const parts: number[] = []
  let rem = total
  while (rem > 0) {
    const cands = [1, 2, 3, 4].filter((p) => p <= rem)
    const bag: number[] = []
    for (const p of cands) for (let i = 0; i < weight[p]; i++) bag.push(p)
    const pick = bag[Math.floor(rng() * bag.length)]
    parts.push(pick)
    rem -= pick
  }
  return parts
}

const charsOf = (s: string) => [...s]

export function buildLayout(seed: number, options: LayoutOptions = {}): Layout {
  const rng = mulberry32(seed)
  const entries = new Map<string, Entry>()
  const { season } = options

  // 言葉を長さ別のキューに（決定的に）並べておく。
  const pools: Record<number, Term[]> = { 1: [], 2: [], 3: [], 4: [] }
  for (const t of WORD_TERMS) {
    const len = charsOf(t.word).length
    if (pools[len]) pools[len].push(t)
  }
  // 旬の言葉: 季節が指定されたら、その季節の語をキューの末尾（＝先に取り出す側）へ。
  const makeQueue = (pool: Term[]): Term[] => {
    if (!season) return shuffle(pool, rng)
    const inSeason = pool.filter((t) => t.season === season)
    const others = pool.filter((t) => t.season !== season)
    return [...shuffle(others, rng), ...shuffle(inSeason, rng)] // pop() で旬から
  }
  const queues: Record<number, Term[]> = {
    1: makeQueue(pools[1]),
    2: makeQueue(pools[2]),
    3: makeQueue(pools[3]),
    4: makeQueue(pools[4]),
  }
  const pickWord = (len: number): Term => {
    if (queues[len].length === 0) queues[len] = makeQueue(pools[len]) // 足りなければ補充
    return queues[len].pop()!
  }

  // まず固定マスを置き、飾りマスは空のまま座標を集める。
  const slots: [number, number][] = []
  const grid: RenderCell[][] = TEMPLATE.map((row, r) =>
    row.map((cell, c) => {
      if (cell.slot) {
        slots.push([r, c])
        return { char: '' } // 後で熟語を流し込む
      }
      const rc: RenderCell = { char: cell.char ?? '', token: cell.token }
      if (cell.term) {
        rc.entryId = cell.term.id
        entries.set(cell.term.id, {
          id: cell.term.id,
          kind: cell.term.kind,
          word: cell.term.word,
          reading: cell.term.reading,
          meaning: cell.term.meaning,
          en: cell.term.en,
          cellKeys: [`${r},${c}`],
        })
      }
      return rc
    }),
  )

  // 飾りマスをシャッフルし、熟語の文字を順に流し込む（＝散らばる）。
  const scattered = shuffle(slots, rng)
  const lengths = composeLengths(scattered.length, rng)
  let si = 0
  lengths.forEach((len, i) => {
    const term = pickWord(len)
    const kanji = charsOf(term.word)
    const id = `w${i}`
    const cellKeys: string[] = []
    for (let k = 0; k < len; k++) {
      const [r, c] = scattered[si++]
      grid[r][c] = { char: kanji[k], entryId: id }
      cellKeys.push(`${r},${c}`)
    }
    entries.set(id, {
      id,
      kind: 'word',
      word: term.word,
      reading: term.reading,
      meaning: term.meaning,
      en: term.en,
      season: term.season,
      cellKeys,
    })
  })

  return { grid, entries }
}
