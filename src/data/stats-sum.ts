import type { DaySummary, GlobalStats } from '@/domain/types'

/** Soma dos agregados diários = totais históricos. */
export function sumDays(days: readonly DaySummary[]): GlobalStats {
  const stats: GlobalStats = { positive: 0, negative: 0, net: 0, count: 0, firstDayKey: null, lastDayKey: null }
  for (const day of days) {
    if (day.count === 0) continue
    stats.positive += day.positive
    stats.negative += day.negative
    stats.net += day.net
    stats.count += day.count
    if (!stats.firstDayKey || day.dayKey < stats.firstDayKey) stats.firstDayKey = day.dayKey
    if (!stats.lastDayKey || day.dayKey > stats.lastDayKey) stats.lastDayKey = day.dayKey
  }
  return stats
}
