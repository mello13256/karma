import { useMemo } from 'react'
import { addDays } from '@shared/dates'
import { categoryBalances, heatmapWeeks, hourCounts, weekdayAverages } from '@shared/insights'
import { addMonths, cumulativeSeries, monthlyTotals, monthOf } from '@shared/stats'
import { ButterflyBars } from '@/components/charts/ButterflyBars'
import { TooltipRow } from '@/components/charts/ChartTooltip'
import { CHART_COLORS } from '@/components/charts/chartUtils'
import { CumulativeArea } from '@/components/charts/CumulativeArea'
import { DivergingBars } from '@/components/charts/DivergingBars'
import { Heatmap } from '@/components/charts/Heatmap'
import { MirrorBars } from '@/components/charts/MirrorBars'
import { PolarityBar } from '@/components/charts/PolarityBar'
import { Card, CardHeader } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { CATEGORIES } from '@/domain/categories'
import { effectiveScore } from '@/domain/summary'
import { useDays } from '@/features/days/DaysProvider'
import { useToday } from '@/features/today/TodayProvider'
import { formatAverage, formatDayMonth, formatMonth, formatMonthShort, formatSigned, formatWeekday } from '@/lib/format'
import { useEvents } from './EventsProvider'

const WEEKDAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
const NET_LINE = '#e4e4e7'

export function ChartsPage() {
  const { dayKey: today } = useToday()
  const { days, stats } = useDays()
  const { events } = useEvents()

  const scored = useMemo(
    () => events.map((e) => ({ createdAt: e.createdAt, score: effectiveScore(e), category: e.category })),
    [events],
  )
  const first = stats.firstDayKey
  const end = first && today > first ? today : (first ?? today)

  const weeks = useMemo(() => heatmapWeeks(days, today, 26), [days, today])
  const cumulative = useMemo(() => (first ? cumulativeSeries(days, first, end, (d) => d.net) : []), [days, first, end])
  const months = useMemo(() => {
    const last = monthOf(today)
    const from = first && monthOf(first) > addMonths(last, -11) ? monthOf(first) : addMonths(last, -11)
    return monthlyTotals(days, from, last)
  }, [days, first, today])
  const weekday = useMemo(() => (first ? weekdayAverages(days, first, end) : Array.from({ length: 7 }, () => 0)), [days, first, end])
  const hours = useMemo(() => hourCounts(scored), [scored])
  const categories = useMemo(() => {
    const balances = new Map(categoryBalances(scored).map((b) => [b.category, b]))
    return CATEGORIES.filter((c) => balances.has(c.id)).map((c) => {
      const b = balances.get(c.id)!
      return { key: c.id, label: c.label, icon: c.icon, positive: b.positive, negative: b.negative }
    })
  }, [scored])

  const empty = !first

  return (
    <div className="space-y-6">
      <PageHeader title="Gráficos" description="O teu karma visto de vários ângulos." />

      {empty ? (
        <Card className="px-5 py-14 text-center text-sm text-zinc-500">Os gráficos aparecem com os primeiros registos.</Card>
      ) : (
        <>
          <Card>
            <CardHeader title="Mapa dos últimos 6 meses" hint="Cada quadrado é um dia; a cor mostra o saldo" />
            <div className="overflow-x-auto px-5 pb-5">
              <Heatmap weeks={weeks} ariaLabel="Mapa de calor do saldo diário dos últimos 6 meses" />
            </div>
          </Card>

          <Card>
            <CardHeader title="Saldo acumulado" hint={`Soma de todos os dias desde ${formatDayMonth(first).replace('.', '')}`} />
            <div className="px-3 pb-4 sm:px-5">
              <CumulativeArea
                ariaLabel="Saldo acumulado ao longo do tempo"
                color={NET_LINE}
                data={cumulative.map((p) => ({
                  key: p.dayKey,
                  value: p.value,
                  label: formatDayMonth(p.dayKey).replace('.', ''),
                  tooltip: (
                    <>
                      <p className="mb-1 font-medium text-zinc-200 first-letter:uppercase">{formatWeekday(p.dayKey)}</p>
                      <TooltipRow label="Acumulado" value={formatSigned(p.value)} swatch={NET_LINE} />
                      <TooltipRow label="Nesse dia" value={formatSigned(p.delta)} />
                    </>
                  ),
                }))}
              />
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Acertos e críticas por mês" hint="Soma dos pontos: acertos para cima, críticas para baixo" />
              <div className="px-3 pb-4 sm:px-5">
                <MirrorBars
                  ariaLabel="Pontos de acertos e de críticas por mês"
                  labelEvery={months.length > 6 ? 2 : 1}
                  data={months.map((m) => ({
                    key: m.month,
                    label: formatMonthShort(m.month),
                    up: m.positive,
                    down: -m.negative,
                    tooltip: (
                      <>
                        <p className="mb-1 font-medium text-zinc-200 first-letter:uppercase">{formatMonth(m.month)}</p>
                        <TooltipRow label="Acertos" value={formatSigned(m.positive)} swatch={CHART_COLORS.positive} />
                        <TooltipRow label="Críticas" value={formatSigned(m.negative)} swatch={CHART_COLORS.negative} />
                        <TooltipRow label="Saldo" value={formatSigned(m.net)} />
                      </>
                    ),
                  }))}
                />
              </div>
            </Card>

            <Card>
              <CardHeader title="Por dia da semana" hint="Saldo médio de cada dia da semana" />
              <div className="px-3 pb-4 sm:px-5">
                <DivergingBars
                  ariaLabel="Saldo médio por dia da semana"
                  labelEvery={1}
                  data={weekday.map((v, i) => ({
                    key: WEEKDAYS[i]!,
                    value: v,
                    label: WEEKDAYS[i]!.slice(0, 3),
                    tooltip: (
                      <>
                        <p className="mb-1 font-medium text-zinc-200">{WEEKDAYS[i]}</p>
                        <TooltipRow label="Saldo médio" value={formatAverage(v)} />
                      </>
                    ),
                  }))}
                />
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader title="Por hora do dia" hint="Quantos registos foram feitos a cada hora: acertos para cima, críticas para baixo" />
            <div className="px-3 pb-4 sm:px-5">
              <MirrorBars
                ariaLabel="Número de acertos e críticas por hora do dia"
                labelEvery={3}
                height={180}
                data={hours.positive.map((up, h) => ({
                  key: String(h),
                  label: `${h}h`,
                  up,
                  down: hours.negative[h] ?? 0,
                  tooltip: (
                    <>
                      <p className="mb-1 font-medium text-zinc-200">
                        {String(h).padStart(2, '0')}:00 – {String(h).padStart(2, '0')}:59
                      </p>
                      <TooltipRow label="Acertos" value={up} swatch={CHART_COLORS.positive} />
                      <TooltipRow label="Críticas" value={hours.negative[h] ?? 0} swatch={CHART_COLORS.negative} />
                    </>
                  ),
                }))}
              />
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <Card>
              <CardHeader title="Por categoria" hint="Pontos de críticas e de acertos em cada categoria" />
              <div className="px-5 pb-5">
                <ButterflyBars data={categories} ariaLabel="Críticas e acertos por categoria" />
              </div>
            </Card>

            <Card>
              <CardHeader title="Como correram os dias" hint={`${stats.activeDays} dias com registos, de ${stats.spanDays} desde ${formatDayMonth(addDays(today, -(stats.spanDays - 1))).replace('.', '')}`} />
              <div className="px-5 pb-5">
                <PolarityBar positive={stats.positiveDays} neutral={stats.neutralDays} negative={stats.negativeDays} />
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
