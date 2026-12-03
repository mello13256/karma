/**
 * Estatísticas calculadas a partir dos agregados diários (days/*).
 * Funções puras, sem Firebase: usadas pelas páginas e pelos testes.
 */
import { addDays, dayKeyToCalendarDate, type DayKey } from './dates.ts'

export interface DayTotals {
  dayKey: DayKey
  positive: number
  /** Soma das pontuações negativas (≤ 0). */
  negative: number
  net: number
  count: number
  positiveCount: number
  negativeCount: number
}

export type MonthKey = string // AAAA-MM

export function emptyDay(dayKey: DayKey): DayTotals {
  return { dayKey, positive: 0, negative: 0, net: 0, count: 0, positiveCount: 0, negativeCount: 0 }
}

/** Segunda-feira da semana a que o dia pertence. */
export function weekStart(day: DayKey): DayKey {
  const weekday = (dayKeyToCalendarDate(day).getUTCDay() + 6) % 7
  return addDays(day, -weekday)
}

export function monthOf(day: DayKey): MonthKey {
  return day.slice(0, 7)
}

export function addMonths(month: MonthKey, amount: number): MonthKey {
  const [y, m] = month.split('-').map(Number)
  const index = (y ?? 1970) * 12 + ((m ?? 1) - 1) + amount
  const year = Math.floor(index / 12)
  const mm = (index % 12) + 1
  return `${year}-${String(mm).padStart(2, '0')}`
}

/** Dias de calendário entre duas chaves, inclusive. */
export function enumerateDays(from: DayKey, to: DayKey): DayKey[] {
  const out: DayKey[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
  return out
}

export function enumerateMonths(from: MonthKey, to: MonthKey): MonthKey[] {
  const out: MonthKey[] = []
  for (let m = from; m <= to; m = addMonths(m, 1)) out.push(m)
  return out
}

/** Dias com pelo menos um acontecimento válido (anulados não contam). */
export function activeDays(days: readonly DayTotals[]): DayTotals[] {
  return days.filter((d) => d.count > 0).sort((a, b) => a.dayKey.localeCompare(b.dayKey))
}

export interface KarmaStats {
  firstDayKey: DayKey | null
  /** Dias de calendário desde o primeiro registo até hoje. */
  spanDays: number
  activeDays: number
  positive: number
  negative: number
  net: number
  count: number
  positiveCount: number
  negativeCount: number
  /** Médias de saldo por dia, semana e mês; períodos sem registos contam como 0. */
  dailyAverage: number
  weeklyAverage: number
  monthlyAverage: number
  best: DayTotals | null
  worst: DayTotals | null
  positiveDays: number
  negativeDays: number
  neutralDays: number
}

export function computeStats(days: readonly DayTotals[], today: DayKey): KarmaStats {
  const active = activeDays(days)
  const first = active[0]?.dayKey ?? null

  const stats: KarmaStats = {
    firstDayKey: first,
    spanDays: 0,
    activeDays: active.length,
    positive: 0,
    negative: 0,
    net: 0,
    count: 0,
    positiveCount: 0,
    negativeCount: 0,
    dailyAverage: 0,
    weeklyAverage: 0,
    monthlyAverage: 0,
    best: null,
    worst: null,
    positiveDays: 0,
    negativeDays: 0,
    neutralDays: 0,
  }
  if (!first) return stats

  for (const d of active) {
    stats.positive += d.positive
    stats.negative += d.negative
    stats.net += d.net
    stats.count += d.count
    stats.positiveCount += d.positiveCount
    stats.negativeCount += d.negativeCount
    if (d.net > 0) stats.positiveDays += 1
    else if (d.net < 0) stats.negativeDays += 1
    else stats.neutralDays += 1
    // Em empate, fica o dia mais recente.
    if (!stats.best || d.net >= stats.best.net) stats.best = d
    if (!stats.worst || d.net <= stats.worst.net) stats.worst = d
  }

  const end = today > first ? today : first
  stats.spanDays = enumerateDays(first, end).length
  const weeks = (enumerateDays(weekStart(first), weekStart(end)).length - 1) / 7 + 1
  const months = enumerateMonths(monthOf(first), monthOf(end)).length

  stats.dailyAverage = stats.net / stats.spanDays
  stats.weeklyAverage = stats.net / weeks
  stats.monthlyAverage = stats.net / months
  return stats
}

/** Os últimos `n` dias até hoje, preenchendo com zeros os dias sem registo. */
export function lastDays(days: readonly DayTotals[], today: DayKey, n: number): DayTotals[] {
  const byKey = new Map(days.map((d) => [d.dayKey, d]))
  return enumerateDays(addDays(today, -(n - 1)), today).map((k) => byKey.get(k) ?? emptyDay(k))
}

export interface MonthTotals {
  month: MonthKey
  positive: number
  negative: number
  net: number
  count: number
}

export function monthlyTotals(days: readonly DayTotals[], from: MonthKey, to: MonthKey): MonthTotals[] {
  const map = new Map<MonthKey, MonthTotals>(
    enumerateMonths(from, to).map((m) => [m, { month: m, positive: 0, negative: 0, net: 0, count: 0 }]),
  )
  for (const d of days) {
    const t = map.get(monthOf(d.dayKey))
    if (!t) continue
    t.positive += d.positive
    t.negative += d.negative
    t.net += d.net
    t.count += d.count
  }
  return [...map.values()]
}

/** Série acumulada dia a dia (ex.: karma negativo acumulado desde o início). */
export function cumulativeSeries(
  days: readonly DayTotals[],
  from: DayKey,
  to: DayKey,
  pick: (d: DayTotals) => number,
): Array<{ dayKey: DayKey; value: number; delta: number }> {
  const byKey = new Map(days.map((d) => [d.dayKey, d]))
  let running = 0
  return enumerateDays(from, to).map((k) => {
    const day = byKey.get(k)
    const delta = day ? pick(day) : 0
    running += delta
    return { dayKey: k, value: running, delta }
  })
}
