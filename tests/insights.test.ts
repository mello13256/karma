import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  bestStreak,
  categoryBalances,
  currentStreak,
  heatmapWeeks,
  hourCounts,
  lisbonHour,
  weekdayAverages,
} from '../shared/insights.ts'
import type { DayTotals } from '../shared/stats.ts'

const day = (dayKey: string, net: number): DayTotals => ({
  dayKey,
  positive: Math.max(net, 0),
  negative: Math.min(net, 0),
  net,
  count: 1,
  positiveCount: net > 0 ? 1 : 0,
  negativeCount: net < 0 ? 1 : 0,
})
const positive = (d: DayTotals) => d.net > 0

test('sequência atual: hoje ainda está a decorrer e não quebra a sequência', () => {
  const days = [day('2026-11-30', 2), day('2026-12-01', 1), day('2026-12-02', 3), day('2026-12-03', -1)]
  assert.equal(currentStreak(days, '2026-12-03', positive), 3) // hoje negativo, mas ainda pode mudar
  assert.equal(currentStreak([...days.slice(0, 3), day('2026-12-03', 2)], '2026-12-03', positive), 4)
  assert.equal(currentStreak(days.slice(0, 3), '2026-12-03', positive), 3) // hoje sem registos → começa ontem
})

test('melhor sequência exige dias seguidos', () => {
  const days = [day('2026-11-01', 1), day('2026-11-02', 1), day('2026-11-04', 1), day('2026-11-05', 1), day('2026-11-06', 1)]
  assert.equal(bestStreak(days, positive), 3)
})

test('média por dia da semana conta dias vazios', () => {
  // 30/11/2026 é segunda; 07/12 também
  const avg = weekdayAverages([day('2026-11-30', 4)], '2026-11-30', '2026-12-07')
  assert.equal(avg[0], 2) // duas segundas: 4 e 0
  assert.equal(avg[1], 0)
})

test('hora de Lisboa e contagens por hora', () => {
  assert.equal(lisbonHour(new Date('2026-07-01T22:30:00Z')), 23) // verão UTC+1
  assert.equal(lisbonHour(new Date('2026-12-01T22:30:00Z')), 22)
  const { positive: p, negative: n } = hourCounts([
    { createdAt: new Date('2026-12-01T10:00:00Z'), score: 3, category: 'humor' },
    { createdAt: new Date('2026-12-01T10:30:00Z'), score: -2, category: 'humor' },
  ])
  assert.equal(p[10], 1)
  assert.equal(n[10], 1)
})

test('equilíbrio por categoria', () => {
  const [humor] = categoryBalances([
    { createdAt: new Date(), score: 3, category: 'humor' },
    { createdAt: new Date(), score: -5, category: 'humor' },
  ])
  assert.deepEqual(humor, { category: 'humor', positive: 3, negative: -5, positiveCount: 1, negativeCount: 1 })
})

test('mapa de calor marca dias futuros', () => {
  const weeks = heatmapWeeks([], '2026-12-03', 2)
  assert.equal(weeks.length, 2)
  assert.equal(weeks[1]!.weekStart, '2026-11-30')
  assert.equal(weeks[1]!.days[3]!?.dayKey, '2026-12-03')
  assert.equal(weeks[1]!.days[4], null)
})
