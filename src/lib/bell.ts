/**
 * 鐘（時の鐘）。
 *
 * - bellForZodiac: その刻に撞く鐘の数（純粋・テスト可能）。
 *     子9 丑8 寅7 卯6 辰5 巳4 午9 未8 申7 酉6 戌5 亥4
 * - playBell: Web Audio で鐘の音を「数」のぶん撞く（副作用）。外部音源は使わない。
 */

/** 十二支ごとの鐘の数（子から） */
export const BELL_BY_ZODIAC = [9, 8, 7, 6, 5, 4, 9, 8, 7, 6, 5, 4] as const

/** 十二支の番号（0=子…11=亥）から鐘の数を返す */
export function bellForZodiac(zodiacIndex: number): number {
  return BELL_BY_ZODIAC[((zodiacIndex % 12) + 12) % 12]
}

// ── Web Audio（鐘の音） ──

let ctx: AudioContext | null = null

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  return ctx
}

/** 一打。減衰する非整数倍音で、寺の鐘めいた響きを合成する。 */
function strike(context: AudioContext, when: number) {
  const fundamental = 311 // 低めの基音
  const partials = [1, 2.0, 2.76, 5.18]
  const gains = [1, 0.55, 0.4, 0.22]

  const master = context.createGain()
  master.connect(context.destination)
  master.gain.setValueAtTime(0.0001, when)
  master.gain.exponentialRampToValueAtTime(0.5, when + 0.005)
  master.gain.exponentialRampToValueAtTime(0.0001, when + 2.4)

  partials.forEach((p, i) => {
    const osc = context.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = fundamental * p
    const g = context.createGain()
    g.gain.value = gains[i]
    osc.connect(g)
    g.connect(master)
    osc.start(when)
    osc.stop(when + 2.6)
  })
}

/** 鐘を times 回撞く。 */
export function playBell(times: number) {
  const context = audioContext()
  if (!context) return
  if (context.state === 'suspended') void context.resume()
  const interval = 0.66
  const t0 = context.currentTime + 0.05
  for (let i = 0; i < times; i++) strike(context, t0 + i * interval)
}
