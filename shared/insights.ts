/**
 * Indicadores extra para a vista do Leonardo (sequências, padrões por dia da semana e hora,
 * categorias e mapa de calor). Funções puras, sem Firebase.
 */
import { addDays, dayKeyToCalendarDate, KARMA_TIMEZONE, type DayKey } from './dates.ts'
import { activeDays, enumerateDays, weekStart, type DayTotals } from './stats.ts'

/**
 * Sequência atual de dias seguidos que cumprem `test` (ex.: saldo positivo).
 * Hoje ainda está a decorrer: se ainda não cumpre, a contagem começa em ontem.
 */
export function currentStreak(days: readonly DayTotals[], today: DayKey, test: (d: DayTotals) => boolean): number {
  const byKey = new Map(days.map((d) => [d.dayKey, d]))
  const ok = (k: DayKey) => {
    const d = byKey.get(k)
    return !!d && d.count > 0 && test(d)
  }
  let cursor = ok(today) ? today : addDays(today, -1)
  let streak = 0
  while (ok(cursor)) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

/** Maior sequência de dias seguidos que cumprem `test`. */
export function bestStreak(days: readonly DayTotals[], test: (d: DayTotals) => boolean): number {
  let best = 0
  let run = 0
  let prev: DayKey | null = null
  for (const d of activeDays(days)) {
    if (!test(d)) {
      run = 0
      prev = d.dayKey
      continue
    }
    run = prev && addDays(prev, 1) === d.dayKey && run > 0 ? run + 1 : 1
    best = Math.max(best, run)
    prev = d.dayKey
  }
  return best
}

/** Média do saldo por dia da semana (segunda = 0 … domingo = 6), contando dias sem registos como 0. */
export function weekdayAverages(days: readonly DayTotals[], from: DayKey, to: DayKey): number[] {
  const byKey = new Map(days.map((d) => [d.dayKey, d]))
  const sums = Array.from({ length: 7 }, () => 0)
  const counts = Array.from({ length: 7 }, () => 0)
  for (const k of enumerateDays(from, to)) {
    const w = (dayKeyToCalendarDate(k).getUTCDay() + 6) % 7
    sums[w]! += byKey.get(k)?.net ?? 0
    counts[w]! += 1
  }
  return sums.map((s, i) => (counts[i] ? s / counts[i]! : 0))
}

const hourFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: KARMA_TIMEZONE, hour: '2-digit', hourCycle: 'h23' })

/** Hora (0–23) em Lisboa. */
export function lisbonHour(date: Date): number {
  return Number(hourFormatter.format(date)) % 24
}

export interface ScoredItem {
  createdAt: Date
  /** Pontuação em vigor (com correções). */
  score: number
  category: string
}

/** Quantos acertos e críticas foram registados em cada hora do dia. */
export function hourCounts(items: readonly ScoredItem[]): { positive: number[]; negative: number[] } {
  const positive = Array.from({ length: 24 }, () => 0)
  const negative = Array.from({ length: 24 }, () => 0)
  for (const it of items) {
    const h = lisbonHour(it.createdAt)
    if (it.score > 0) positive[h]! += 1
    else if (it.score < 0) negative[h]! += 1
  }
  return { positive, negative }
}

export interface CategoryBalance {
  category: string
  positive: number
  negative: number
  positiveCount: number
  negativeCount: number
}

/** Soma positiva e negativa por categoria. */
export function categoryBalances(items: readonly ScoredItem[]): CategoryBalance[] {
  const map = new Map<string, CategoryBalance>()
  for (const it of items) {
    const b = map.get(it.category) ?? { category: it.category, positive: 0, negative: 0, positiveCount: 0, negativeCount: 0 }
    if (it.score > 0) {
      b.positive += it.score
      b.positiveCount += 1
    } else if (it.score < 0) {
      b.negative += it.score
      b.negativeCount += 1
    }
    map.set(it.category, b)
  }
  return [...map.values()]
}

/** Semanas (segunda a domingo) para o mapa de calor; dias futuros ficam `null`. */
export function heatmapWeeks(
  days: readonly DayTotals[],
  today: DayKey,
  weeks: number,
): Array<{ weekStart: DayKey; days: Array<{ dayKey: DayKey; day: DayTotals | undefined } | null> }> {
  const byKey = new Map(days.map((d) => [d.dayKey, d]))
  const lastWeek = weekStart(today)
  const out = []
  for (let w = weeks - 1; w >= 0; w--) {
    const start = addDays(lastWeek, -7 * w)
    out.push({
      weekStart: start,
      days: Array.from({ length: 7 }, (_, i) => {
        const k = addDays(start, i)
        return k > today ? null : { dayKey: k, day: byKey.get(k) }
      }),
    })
  }
  return out
}
