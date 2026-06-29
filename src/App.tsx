import { useEffect, useMemo, useRef, useState } from 'react'
import { getWadokei, hourTokens } from './lib/wadokei'
import type { TermKind } from './lib/terms'
import { buildLayout, seedFromDate } from './lib/layout'
import { getSunTimes, TOKYO } from './lib/sun'
import { getFuteijiho } from './lib/futeijiho'
import { seasonOf, SEASON_LABEL } from './lib/season'
import { bellForZodiac, playBell } from './lib/bell'
import { WordClock } from './components/WordClock'
import styles from './App.module.css'

/** 盤面を改めるときの、沈んで浮かぶフェードの長さ（ms） */
const RENEW_FADE_MS = 650

type System = 'teiji' | 'futeiji'

interface Settings {
  /** 時法（定時法／不定時法） */
  system: System
  /** 数字盤に現在の「時」を灯す */
  hourBoard: boolean
  /** 現代時刻を大字で盤に刻む */
  inscription: boolean
  /** 算用数字を添える */
  arabic: boolean
  /** 旬の言葉（季節の熟語を優先） */
  seasonal: boolean
  /** 不定時法を現在地の日の出・日の入りで */
  geo: boolean
  /** 刻の変わり目に鐘を鳴らす */
  bell: boolean
}

const DEFAULT_SETTINGS: Settings = {
  system: 'teiji',
  hourBoard: true,
  inscription: true,
  arabic: true,
  seasonal: true,
  geo: false,
  bell: false,
}

const STORAGE_KEY = 'wadokei.settings'

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) }
  } catch {
    // 読めなければ既定
  }
  return DEFAULT_SETTINGS
}

const KIND_LABEL: Record<TermKind, string> = {
  word: 'ことば',
  zodiac: '十二支の刻',
  unit: '時刻の単位',
}

const KIND_LABEL_EN: Record<TermKind, string> = {
  word: 'Japanese phrase',
  zodiac: 'Zodiac hour',
  unit: 'Time unit',
}

/** 分（真夜中から）を「H:MM」に */
const fmtClock = (min: number) => {
  const h = Math.floor(min / 60) % 24
  const m = min % 60
  return `${h}:${String(m).padStart(2, '0')}`
}

/** しつらえの入/切スイッチ */
function Toggle({
  label,
  on,
  onToggle,
}: {
  label: string
  on: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      className={`${styles.toggle} ${on ? styles.toggleOn : ''}`}
      aria-pressed={on}
      onClick={onToggle}
    >
      <span className={styles.toggleLabel}>{label}</span>
      <span className={styles.toggleState}>{on ? '入' : '切'}</span>
    </button>
  )
}

export default function App() {
  const [now, setNow] = useState(() => new Date())
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [settingsOpen, setSettingsOpen] = useState(false)
  // 既定は「その日の言葉」。改めるたびに次の盤面へ進む。
  const [seed, setSeed] = useState(() => seedFromDate(new Date()))
  const [renewing, setRenewing] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null)
  const renewTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevKoku = useRef<string | null>(null)

  const { system, hourBoard, inscription, arabic, seasonal, geo, bell } = settings
  const isFuteiji = system === 'futeiji'

  // 旬の言葉: 現在の季節で熟語を寄せる。
  const season = seasonal ? seasonOf(now) : undefined
  const layout = useMemo(
    () => buildLayout(seed, { season }),
    [seed, season],
  )
  const selectedEntry = selectedId ? layout.entries.get(selectedId) ?? null : null

  // 設定を保存する。
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // 保存できなくても動作は続ける
    }
  }, [settings])

  // 1 秒ごとに現在時刻を更新する。
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // タイマーの後始末。
  useEffect(
    () => () => {
      if (renewTimer.current) clearTimeout(renewTimer.current)
    },
    [],
  )

  // Esc で解説を閉じる。
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // 現在地の取得（geo を入にしたとき）。失敗すれば東京のまま。
  useEffect(() => {
    if (!geo) {
      setCoords(null)
      return
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setCoords(null), // 取得失敗時は東京
      { timeout: 8000, maximumAge: 60 * 60 * 1000 },
    )
  }, [geo])

  const teiji = getWadokei(now)

  // 日の出・日の入り。現在地が取れていればそれを、なければ東京を使う。
  const place = geo && coords ? coords : TOKYO
  const dateKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`
  const sun = useMemo(
    () => getSunTimes(now, place.lat, place.lon, -now.getTimezoneOffset() / 60),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dateKey, place.lat, place.lon],
  )
  const futeiji = getFuteijiho(now, sun.sunriseMin, sun.sunsetMin)
  const usingCurrentLocation = geo && coords !== null

  // 刻と、その刻に撞く鐘の数。
  const currentBell = isFuteiji ? futeiji.bell : bellForZodiac(teiji.zodiacIndex)
  const kokuKey = isFuteiji ? `f${futeiji.zodiacIndex}` : `t${teiji.zodiacIndex}`

  // 刻が変わったら鐘を撞く（鐘の音が入のとき）。初回は鳴らさない。
  useEffect(() => {
    const prev = prevKoku.current
    prevKoku.current = kokuKey
    if (prev !== null && prev !== kokuKey && bell) playBell(currentBell)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kokuKey])

  const baseTokens = isFuteiji ? futeiji.tokens : teiji.tokens
  const activeTokens = hourBoard
    ? [...baseTokens, ...hourTokens(now.getHours())]
    : baseTokens
  const topNote = isFuteiji ? futeiji.note : teiji.special
  const headline = isFuteiji ? futeiji.bellName : teiji.label

  const set = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }))

  // 同じ言葉を再タップしたら閉じる（トグル）。
  const handleSelect = (entryId: string) =>
    setSelectedId((prev) => (prev === entryId ? null : entryId))

  // 盤面を改める。連打はせず、ひと呼吸おいて静かに入れ替わる。
  const handleRenew = () => {
    if (renewing) return
    setSelectedId(null)
    setRenewing(true) // 沈む
    renewTimer.current = setTimeout(() => {
      setSeed((s) => s + 1) // 言葉を改める
      setRenewing(false) // 浮かぶ
    }, RENEW_FADE_MS)
  }

  return (
    <main className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>和時計</h1>
        <p className={styles.subtitle}>
          {isFuteiji ? '鐘の数で時を読む（不定時法）' : '十二支の刻で時を読む'}
        </p>
      </header>

      <WordClock
        grid={layout.grid}
        activeTokens={activeTokens}
        selectedEntryId={selectedId}
        onSelectEntry={handleSelect}
        dimmed={renewing}
        inscription={inscription ? teiji.modernDaiji : null}
      />

      <div className={styles.controls}>
        <p className={styles.hint}>
          文字にふれて、ちらばる言葉を
          <span className={styles.hintEn}>
            Tap a character — its scattered word lights up
          </span>
        </p>
        <button
          type="button"
          className={styles.renew}
          onClick={handleRenew}
          disabled={renewing}
        >
          盤面を改める
          <span className={styles.renewEn}>Renew the words</span>
        </button>
      </div>

      <section className={styles.readout} aria-live="polite">
        {topNote && <p className={styles.special}>{topNote}</p>}
        <p className={styles.label}>{headline}</p>
        {isFuteiji && <p className={styles.modernSub}>{futeiji.zodiacLabel}</p>}
        {isFuteiji && (
          <p className={styles.sunInfo}>
            明六つ {fmtClock(sun.sunriseMin)}　暮六つ {fmtClock(sun.sunsetMin)}
            <span className={styles.sunInfoSub}>
              {usingCurrentLocation ? '現在地' : '東京'}の日の出・日の入りより
            </span>
          </p>
        )}
        {arabic && <p className={styles.modernSub}>{teiji.modern}</p>}
        {bell && (
          <button
            type="button"
            className={styles.bellBtn}
            onClick={() => playBell(currentBell)}
          >
            ♪ 鐘を撞く（{currentBell}つ）
          </button>
        )}
      </section>

      <button
        type="button"
        className={styles.gear}
        aria-expanded={settingsOpen}
        onClick={() => setSettingsOpen((o) => !o)}
      >
        ⚙ しつらえ
      </button>

      {settingsOpen && (
        <div className={styles.settings} aria-label="しつらえ（設定）">
          <div className={styles.settingRow}>
            <span className={styles.settingLabel}>時法</span>
            <nav className={styles.modes} aria-label="時法">
              <button
                type="button"
                className={`${styles.modeBtn} ${!isFuteiji ? styles.active : ''}`}
                aria-pressed={!isFuteiji}
                onClick={() => set({ system: 'teiji' })}
              >
                定時法
              </button>
              <button
                type="button"
                className={`${styles.modeBtn} ${isFuteiji ? styles.active : ''}`}
                aria-pressed={isFuteiji}
                onClick={() => set({ system: 'futeiji' })}
              >
                不定時法
              </button>
            </nav>
          </div>

          <div className={styles.settingRow}>
            <span className={styles.settingLabel}>表示</span>
            <div className={styles.toggleGroup}>
              <Toggle
                label="数字盤の時"
                on={hourBoard}
                onToggle={() => set({ hourBoard: !hourBoard })}
              />
              <Toggle
                label="大字の刻印"
                on={inscription}
                onToggle={() => set({ inscription: !inscription })}
              />
              <Toggle
                label="算用数字"
                on={arabic}
                onToggle={() => set({ arabic: !arabic })}
              />
            </div>
          </div>

          <div className={styles.settingRow}>
            <span className={styles.settingLabel}>趣向</span>
            <div className={styles.toggleGroup}>
              <Toggle
                label={`旬の言葉${seasonal ? `（${SEASON_LABEL[seasonOf(now)]}）` : ''}`}
                on={seasonal}
                onToggle={() => set({ seasonal: !seasonal })}
              />
              <Toggle
                label="鐘の音"
                on={bell}
                onToggle={() => set({ bell: !bell })}
              />
              <Toggle
                label="現在地の日の出"
                on={geo}
                onToggle={() => set({ geo: !geo })}
              />
            </div>
          </div>
        </div>
      )}

      {selectedEntry && (
        <div
          className={styles.card}
          role="dialog"
          aria-label={`${selectedEntry.word} の解説`}
        >
          <button
            type="button"
            className={styles.cardClose}
            aria-label="閉じる"
            onClick={() => setSelectedId(null)}
          >
            ✕
          </button>
          <p className={styles.cardKind}>
            {KIND_LABEL[selectedEntry.kind]}
            <span className={styles.cardKindEn}>{KIND_LABEL_EN[selectedEntry.kind]}</span>
          </p>
          <p className={styles.cardWord}>
            {selectedEntry.word}
            <span className={styles.cardReading}>{selectedEntry.reading}</span>
          </p>
          <p className={styles.cardMeaning}>{selectedEntry.meaning}</p>
          <p className={styles.cardEn}>{selectedEntry.en}</p>
        </div>
      )}
    </main>
  )
}
