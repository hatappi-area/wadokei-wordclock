import type { RenderCell } from '../lib/layout'
import styles from './WordClock.module.css'

interface Props {
  /** 表示する文字盤（固定マス＋熟語を散らした飾りマス） */
  grid: RenderCell[][]
  /** 現在点灯すべきトークン一覧（時計） */
  activeTokens: string[]
  /** 選択中の entryId（タップで解説中の言葉。同じ id のマスが一斉に灯る） */
  selectedEntryId: string | null
  /** マスのタップ。entryId があれば渡す */
  onSelectEntry: (entryId: string) => void
  /** 盤面を改める最中（沈んで浮かぶフェード） */
  dimmed?: boolean
  /** 盤面下部に刻印する現代時刻（大字）。null なら刻まない（和時計モード） */
  inscription?: string | null
}

/**
 * 漆パネル：漢字を格子状に敷き詰めた文字盤＋下部の刻印。
 * - activeTokens に含まれるマスは金色に灯る（時計）。
 * - 熟語のマスはタップでき、選択中は同じ熟語の文字が一斉にスポットライト点灯する。
 * - inscription があれば、盤面下部に大字の現代時刻を刻印する。
 */
export function WordClock({
  grid,
  activeTokens,
  selectedEntryId,
  onSelectEntry,
  dimmed,
  inscription,
}: Props) {
  const active = new Set(activeTokens)

  return (
    <div className={`${styles.panel} ${dimmed ? styles.dimmed : ''}`}>
      <div className={styles.grid} role="group" aria-label="和時計の文字盤">
        {grid.flatMap((row, r) =>
          row.map((cell, c) => {
            const isLit = cell.token !== undefined && active.has(cell.token)
            const isSelected =
              cell.entryId !== undefined && cell.entryId === selectedEntryId
            const entryId = cell.entryId

            const className = [
              styles.cell,
              isLit ? styles.lit : '',
              isSelected ? styles.selected : '',
              entryId ? styles.clickable : '',
            ]
              .filter(Boolean)
              .join(' ')

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                className={className}
                disabled={!entryId}
                aria-label={entryId ? `${cell.char} を含む言葉を見る` : cell.char}
                onClick={entryId ? () => onSelectEntry(entryId) : undefined}
              >
                {cell.char}
              </button>
            )
          }),
        )}
      </div>

      {inscription && (
        <div className={styles.inscription} aria-hidden="true">
          <span className={styles.inscriptionRule} />
          <span className={styles.inscriptionText}>{inscription}</span>
        </div>
      )}
    </div>
  )
}
