import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  addMonths,
  computeStats,
  cumulativeSeries,
  emptyDay,
  lastDays,
  monthlyTotals,
  weekStart,
  type DayTotals,
} from '../shared/stats.ts'

const day = (dayKey: string, pos: number, neg: number, pc = pos ? 1 : 0, nc = neg ? 1 : 0): DayTotals => ({
  dayKey,
  positive: pos,
  negative: neg,
  net: pos + neg,
  count: pc + nc,
  positiveCount: pc,
  negativeCount: nc,
})

test('semana começa à segunda-feira', () => {
  assert.equal(weekStart('2026-12-03'), '2026-11-30') // quinta → segunda
  assert.equal(weekStart('2026-11-30'), '2026-11-30')
  assert.equal(weekStart('2026-12-06'), '2026-11-30') // domingo
})

test('addMonths atravessa o ano', () => {
  assert.equal(addMonths('2026-12', 1), '2027-01')
  assert.equal(addMonths('2026-01', -1), '2025-12')
})

test('estatísticas: médias contam dias, semanas e meses sem registos como 0', () => {
  const days = [day('2026-11-28', 6, 0), day('2026-12-01', 0, -4), day('2026-12-03', 3, -3), emptyDay('2026-12-02')]
  const s = computeStats(days, '2026-12-03')
  assert.equal(s.firstDayKey, '2026-11-28')
  assert.equal(s.activeDays, 3)
  assert.equal(s.spanDays, 6)
  assert.equal(s.net, 2)
  assert.equal(s.dailyAverage, 2 / 6)
  assert.equal(s.weeklyAverage, 2 / 2) // semanas de 23/11 e 30/11
  assert.equal(s.monthlyAverage, 2 / 2) // novembro e dezembro
  assert.equal(s.best?.dayKey, '2026-11-28')
  assert.equal(s.worst?.dayKey, '2026-12-01')
  assert.deepEqual([s.positiveDays, s.negativeDays, s.neutralDays], [1, 1, 1])
})

test('estatísticas vazias', () => {
  const s = computeStats([], '2026-12-03')
  assert.equal(s.firstDayKey, null)
  assert.equal(s.dailyAverage, 0)
  assert.equal(s.best, null)
})

test('últimos 30 dias preenche lacunas', () => {
  const series = lastDays([day('2026-12-01', 2, 0)], '2026-12-03', 30)
  assert.equal(series.length, 30)
  assert.equal(series.at(-1)?.dayKey, '2026-12-03')
  assert.equal(series.at(-3)?.net, 2)
})

test('negativo acumulado e totais mensais', () => {
  const days = [day('2026-11-30', 0, -2), day('2026-12-02', 1, -5)]
  const cum = cumulativeSeries(days, '2026-11-30', '2026-12-02', (d) => d.negative)
  assert.deepEqual(
    cum.map((c) => c.value),
    [-2, -2, -7],
  )
  const months = monthlyTotals(days, '2026-11', '2026-12')
  assert.deepEqual(
    months.map((m) => m.negative),
    [-2, -5],
  )
})
