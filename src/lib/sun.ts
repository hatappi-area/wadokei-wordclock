/**
 * 日の出・日の入りの計算（外部APIを使わない天文計算）。
 *
 * 米海軍天文台（Almanac）の "Sunrise/Sunset Algorithm" に基づく純粋関数。
 * 緯度・経度・日付・タイムゾーンから、その地のローカル時刻での
 * 日の出・日の入りを「真夜中からの分」で返す。精度は分オーダー。
 *
 * 不定時法（季節で一刻の長さが変わる）の基準に用いる。
 */

const D2R = Math.PI / 180
const R2D = 180 / Math.PI
const sinD = (d: number) => Math.sin(d * D2R)
const cosD = (d: number) => Math.cos(d * D2R)
const tanD = (d: number) => Math.tan(d * D2R)
const acosD = (x: number) => Math.acos(x) * R2D
const atanD = (x: number) => Math.atan(x) * R2D
const mod = (a: number, n: number) => ((a % n) + n) % n

/** 公式の日の出/日の入り（大気差・太陽視半径込み）の天頂角 */
const ZENITH = 90.8333

export interface SunTimes {
  /** 日の出（真夜中からの分） */
  sunriseMin: number
  /** 日の入り（真夜中からの分） */
  sunsetMin: number
  /** 高緯度で終日 昼/夜 となり計算不能だった場合 true（日本では起きない） */
  polar: boolean
}

/** 年・月・日から通日（その年の何日目か）を求める（Almanac 方式） */
export function dayOfYear(year: number, month: number, day: number): number {
  const n1 = Math.floor((275 * month) / 9)
  const n2 = Math.floor((month + 9) / 12)
  const n3 = 1 + Math.floor((year - 4 * Math.floor(year / 4) + 2) / 3)
  return n1 - n2 * n3 + day - 30
}

/** rising=true で日の出、false で日の入り。戻り値はローカル時刻の分（不能なら null） */
function calc(
  N: number,
  lat: number,
  lon: number,
  tzHours: number,
  rising: boolean,
): number | null {
  const lngHour = lon / 15
  const t = rising ? N + (6 - lngHour) / 24 : N + (18 - lngHour) / 24

  // 太陽の平均近点角と黄経
  const M = 0.9856 * t - 3.289
  let L = M + 1.916 * sinD(M) + 0.02 * sinD(2 * M) + 282.634
  L = mod(L, 360)

  // 赤経（黄経と同じ象限に合わせる）
  let RA = mod(atanD(0.91764 * tanD(L)), 360)
  const Lquad = Math.floor(L / 90) * 90
  const RAquad = Math.floor(RA / 90) * 90
  RA = (RA + (Lquad - RAquad)) / 15

  // 赤緯
  const sinDec = 0.39782 * sinD(L)
  const cosDec = Math.sqrt(1 - sinDec * sinDec)

  // 時角
  const cosH = (cosD(ZENITH) - sinDec * sinD(lat)) / (cosDec * cosD(lat))
  if (cosH > 1 || cosH < -1) return null // 終日 夜 / 終日 昼

  const H = (rising ? 360 - acosD(cosH) : acosD(cosH)) / 15
  const T = H + RA - 0.06571 * t - 6.622
  const UT = mod(T - lngHour, 24)
  const local = mod(UT + tzHours, 24)
  return Math.round(local * 60)
}

/**
 * 日の出・日の入りを求める。
 * @param tzHours UTC からの時差（時間）。例: 日本 = +9
 */
export function getSunTimes(
  date: Date,
  lat: number,
  lon: number,
  tzHours: number,
): SunTimes {
  const N = dayOfYear(date.getFullYear(), date.getMonth() + 1, date.getDate())
  const sunriseMin = calc(N, lat, lon, tzHours, true)
  const sunsetMin = calc(N, lat, lon, tzHours, false)
  if (sunriseMin === null || sunsetMin === null) {
    // 高緯度のフォールバック（6時〜18時）
    return { sunriseMin: 6 * 60, sunsetMin: 18 * 60, polar: true }
  }
  return { sunriseMin, sunsetMin, polar: false }
}

/** 主要都市の座標（既定は東京） */
export const TOKYO = { name: '東京', lat: 35.6895, lon: 139.6917 } as const
