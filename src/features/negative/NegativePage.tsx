import { Flame } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { MEMBER_NAMES } from '@shared/karma'
import { addMonths, cumulativeSeries, monthlyTotals, monthOf } from '@shared/stats'
import { TooltipRow } from '@/components/charts/ChartTooltip'
import { CumulativeArea } from '@/components/charts/CumulativeArea'
import { DivergingBars } from '@/components/charts/DivergingBars'
import { HBars } from '@/components/charts/HBars'
import { EventItem } from '@/components/EventItem'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Card, CardHeader } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import { StatTile } from '@/components/ui/StatTile'
import { subscribeNegativeEvents } from '@/data/events'
import { CATEGORIES } from '@/domain/categories'
import { effectiveScore } from '@/domain/summary'
import type { KarmaEvent } from '@/domain/types'
import { useDays } from '@/features/days/DaysProvider'
import { useToday } from '@/features/today/TodayProvider'
import { formatAverage, formatDayMonth, formatMonth, formatMonthShort, formatShortDay, formatSigned, formatWeekday } from '@/lib/format'

const NEGATIVE = 'var(--color-negative)'

/** Contabilização independente do karma negativo, desde o início do projeto. */
export function NegativePage() {
  const { dayKey: today } = useToday()
  const { days, stats, loading } = useDays()
  const [events, setEvents] = useState<KarmaEvent[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => subscribeNegativeEvents(setEvents, () => setError(true)), [])

  const active = useMemo(() => (events ?? []).filter((e) => !e.voided), [events])

  const byCategory = useMemo(() => {
    const totals = new Map<string, { sum: number; count: number }>()
    for (const e of active) {
      const t = totals.get(e.category) ?? { sum: 0, count: 0 }
      t.sum += effectiveScore(e)
      t.count += 1
      totals.set(e.category, t)
    }
    return CATEGORIES.filter((c) => totals.has(c.id))
      .map((c) => {
        const t = totals.get(c.id)!
        return { key: c.id, label: c.label, icon: c.icon, value: t.sum, detail: `${t.count} acontecimentos` }
      })
      .sort((a, b) => a.value - b.value)
  }, [active])

  const byAuthor = useMemo(
    () =>
      MEMBER_NAMES.map((name) => {
        const mine = active.filter((e) => e.authorName === name)
        return { name, sum: mine.reduce((s, e) => s + effectiveScore(e), 0), count: mine.length }
      }),
    [active],
  )

  const worst = useMemo(() => [...active].sort((a, b) => effectiveScore(a) - effectiveScore(b)).slice(0, 5), [active])

  const cumulative = useMemo(() => {
    if (!stats.firstDayKey) return []
    return cumulativeSeries(days, stats.firstDayKey, today > stats.firstDayKey ? today : stats.firstDayKey, (d) => d.negative)
  }, [days, stats.firstDayKey, today])

  const months = useMemo(() => {
    const last = monthOf(today)
    const first = stats.firstDayKey ? monthOf(stats.firstDayKey) : last
    const from = first > addMonths(last, -11) ? first : addMonths(last, -11)
    return monthlyTotals(days, from, last)
  }, [days, stats.firstDayKey, today])

  const negativeDays = days.filter((d) => d.negative < 0).length
  const perEvent = stats.negativeCount ? stats.negative / stats.negativeCount : 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Karma negativo"
        description={stats.firstDayKey ? `Acumulado desde ${formatShortDay(stats.firstDayKey)}, sem descontar o positivo.` : 'Ainda não há registos.'}
      />

      <Card translucent className="overflow-hidden p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">Total acumulado</p>
          <Flame className="size-5 text-negative/80" />
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
          <AnimatedNumber
            value={stats.negative}
            signed
            className="tabular text-7xl leading-none font-semibold tracking-[-0.04em] text-negative sm:text-8xl"
          />
          {loading && <Spinner className="mb-3" />}
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-4">
          <Mini label="Acontecimentos" value={String(stats.negativeCount)} />
          <Mini label="Média por acontecimento" value={formatAverage(perEvent)} />
          <Mini label="Dias com negativo" value={String(negativeDays)} />
          <Mini label="Por dia (desde o início)" value={formatAverage(stats.spanDays ? stats.negative / stats.spanDays : 0)} />
        </dl>
      </Card>

      <Card>
        <CardHeader title="Evolução do acumulado" hint="Soma diária do karma negativo desde o primeiro registo" />
        <div className="px-3 pb-4 sm:px-5">
          {cumulative.length === 0 ? (
            <p className="py-10 text-center text-sm text-zinc-500">Sem dados ainda.</p>
          ) : (
            <CumulativeArea
              ariaLabel="Karma negativo acumulado ao longo do tempo"
              color={NEGATIVE}
              data={cumulative.map((p) => ({
                key: p.dayKey,
                value: p.value,
                label: formatDayMonth(p.dayKey).replace('.', ''),
                tooltip: (
                  <>
                    <p className="mb-1 font-medium text-zinc-200 first-letter:uppercase">{formatWeekday(p.dayKey)}</p>
                    <TooltipRow label="Acumulado" value={formatSigned(p.value)} swatch={NEGATIVE} />
                    <TooltipRow label="Nesse dia" value={formatSigned(p.delta)} />
                  </>
                ),
              }))}
            />
          )}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Por mês" hint="Últimos 12 meses" />
          <div className="px-3 pb-4 sm:px-5">
            <DivergingBars
              ariaLabel="Karma negativo por mês"
              color={NEGATIVE}
              height={180}
              labelEvery={months.length > 6 ? 2 : 1}
              data={months.map((m) => ({
                key: m.month,
                value: m.negative,
                label: formatMonthShort(m.month),
                tooltip: (
                  <>
                    <p className="mb-1 font-medium text-zinc-200 first-letter:uppercase">{formatMonth(m.month)}</p>
                    <TooltipRow label="Negativo" value={formatSigned(m.negative)} swatch={NEGATIVE} />
                    <TooltipRow label="Saldo do mês" value={formatSigned(m.net)} />
                  </>
                ),
              }))}
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Por categoria" hint="Onde o karma negativo se concentra" />
          <div className="px-5 pb-5">
            {error ? (
              <p className="text-sm text-negative">Não foi possível carregar os acontecimentos.</p>
            ) : events === null ? (
              <Spinner />
            ) : byCategory.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-500">Nenhum acontecimento negativo.</p>
            ) : (
              <HBars data={byCategory} color={NEGATIVE} ariaLabel="Karma negativo por categoria" />
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="grid grid-cols-2 gap-3 self-start">
          {byAuthor.map((a) => (
            <StatTile
              key={a.name}
              label={`Registado por ${a.name}`}
              value={formatSigned(a.sum)}
              tone={a.sum < 0 ? 'negative' : 'neutral'}
              hint={`${a.count} ${a.count === 1 ? 'acontecimento' : 'acontecimentos'}`}
            />
          ))}
        </div>

        <Card>
          <CardHeader title="Os mais pesados" hint="Acontecimentos com pontuação mais negativa" />
          {worst.length === 0 ? (
            <p className="px-5 pb-6 text-sm text-zinc-500">Nada por aqui.</p>
          ) : (
            <ul className="px-2 pb-2">
              {worst.map((e) => (
                <EventItem key={e.id} event={e} showDate />
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="tabular mt-1 text-xl font-semibold tracking-tight text-zinc-100">{value}</dd>
    </div>
  )
}
