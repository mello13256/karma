import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { addDays } from '@shared/dates'
import { holtForecast } from '@shared/forecast'
import { lastDays, monthOf, type DayTotals } from '@shared/stats'
import { TooltipRow } from '@/components/charts/ChartTooltip'
import { DivergingBars } from '@/components/charts/DivergingBars'
import { PolarityBar } from '@/components/charts/PolarityBar'
import { Card, CardHeader } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatTile, toneOf } from '@/components/ui/StatTile'
import { useDays } from '@/features/days/DaysProvider'
import { useToday } from '@/features/today/TodayProvider'
import { cn, formatAverage, formatDayMonth, formatShortDay, formatSigned, formatWeekday } from '@/lib/format'

export function StatsPage() {
  const { dayKey: today } = useToday()
  const { days, stats } = useDays()
  const last30 = lastDays(days, today, 30)
  const last30Net = last30.reduce((sum, d) => sum + d.net, 0)
  const empty = !stats.firstDayKey

  // Tendência e previsão: só a partir do primeiro dia com registos.
  const observed = last30.filter((d) => stats.firstDayKey && d.dayKey >= stats.firstDayKey)
  const { fitted, forecast } = holtForecast(
    observed.map((d) => d.net),
    FORECAST_DAYS,
  )
  const offset = last30.length - observed.length
  const trend = [...last30.map((_, i) => (i < offset ? null : (fitted[i - offset] ?? null))), ...(empty ? [] : forecast)]
  const forecastTotal = forecast.reduce((a, b) => a + b, 0)
  const future = empty
    ? []
    : forecast.map((value, i) => {
        const key = addDays(today, i + 1)
        return {
          key,
          value: 0,
          forecast: true,
          label: formatDayMonth(key).replace('.', ''),
          tooltip: (
            <>
              <p className="mb-1 font-medium text-zinc-200 first-letter:uppercase">{formatWeekday(key)}</p>
              <TooltipRow label="Previsão" value={`≈ ${formatAverage(value)}`} swatch="#a1a1aa" />
            </>
          ),
        }
      })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Estatísticas"
        description={
          empty
            ? 'Ainda não há registos.'
            : `Desde ${formatShortDay(stats.firstDayKey!)} · ${stats.spanDays} ${stats.spanDays === 1 ? 'dia' : 'dias'}, ${stats.activeDays} com registos`
        }
      />

      <section aria-label="Médias" className="grid gap-3 sm:grid-cols-3">
        <StatTile label="Média diária" value={formatAverage(stats.dailyAverage)} tone={toneOf(stats.dailyAverage)} hint="Dias sem registos contam como 0" />
        <StatTile label="Média semanal" value={formatAverage(stats.weeklyAverage)} tone={toneOf(stats.weeklyAverage)} hint="Semanas de segunda a domingo" />
        <StatTile label="Média mensal" value={formatAverage(stats.monthlyAverage)} tone={toneOf(stats.monthlyAverage)} hint="Inclui o mês em curso" />
      </section>

      <section aria-label="Totais" className="grid gap-3 sm:grid-cols-3">
        <StatTile label="Total positivo" value={formatSigned(stats.positive)} tone="positive" hint={`${stats.positiveCount} acontecimentos`} />
        <StatTile label="Total negativo" value={formatSigned(stats.negative)} tone="negative" hint={`${stats.negativeCount} acontecimentos`} />
        <StatTile label="Saldo histórico" value={formatSigned(stats.net)} tone={toneOf(stats.net)} hint={`${stats.count} acontecimentos`} />
      </section>

      <Card>
        <CardHeader
          title="Evolução dos últimos 30 dias"
          hint={`Saldo diário · total no período ${formatSigned(last30Net)}`}
        />
        <div className="px-3 pb-4 sm:px-5">
          <ul className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 px-2 text-[11px] text-zinc-400" aria-label="Legenda">
            <li className="flex items-center gap-1.5">
              <span className="flex h-2.5 overflow-hidden rounded-[3px]">
                <span className="w-1.5 bg-positive" />
                <span className="w-1.5 bg-negative" />
              </span>
              Saldo diário
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded-full bg-zinc-400" />
              Tendência e previsão ({FORECAST_DAYS} dias)
            </li>
            {!empty && (
              <li className="tabular ml-auto text-zinc-500">
                Próximos {FORECAST_DAYS} dias: ≈ {formatAverage(forecastTotal)}
                {observed.length < 7 && ' · poucos dados, previsão pouco fiável'}
              </li>
            )}
          </ul>
          <DivergingBars
            ariaLabel="Saldo diário dos últimos 30 dias, com tendência e previsão para os próximos 7 dias"
            trend={empty ? undefined : trend}
            data={[
              ...last30.map((d, i) => ({
                key: d.dayKey,
                value: d.net,
                label: formatDayMonth(d.dayKey).replace('.', ''),
                tooltip: <DayTooltip day={d} trend={i >= offset ? fitted[i - offset] : undefined} />,
              })),
              ...future,
            ]}
          />
          <DataTable days={last30} />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Melhor e pior dia" hint="Por saldo do dia" />
          <div className="grid gap-px overflow-hidden rounded-b-2xl border-t border-line bg-line sm:grid-cols-2">
            <ExtremeDay label="Melhor dia" day={stats.best} icon="up" />
            <ExtremeDay label="Pior dia" day={stats.worst} icon="down" />
          </div>
        </Card>

        <Card>
          <CardHeader title="Dias positivos e negativos" hint={`Entre os ${stats.activeDays} dias com registos`} />
          <div className="px-5 pb-5">
            <PolarityBar positive={stats.positiveDays} neutral={stats.neutralDays} negative={stats.negativeDays} />
          </div>
        </Card>
      </div>
    </div>
  )
}

const FORECAST_DAYS = 7

function DayTooltip({ day, trend }: { day: DayTotals; trend?: number }) {
  return (
    <>
      <p className="mb-1 font-medium text-zinc-200 first-letter:uppercase">{formatWeekday(day.dayKey)}</p>
      {day.count === 0 ? (
        <p className="text-zinc-500">Sem registos</p>
      ) : (
        <>
          <TooltipRow label="Saldo" value={formatSigned(day.net)} />
          <TooltipRow label="Positivo" value={formatSigned(day.positive)} swatch="var(--color-positive)" />
          <TooltipRow label="Negativo" value={formatSigned(day.negative)} swatch="var(--color-negative)" />
          <TooltipRow label="Registos" value={day.count} />
        </>
      )}
      {trend !== undefined && <TooltipRow label="Tendência" value={formatAverage(trend)} swatch="#a1a1aa" />}
    </>
  )
}

function ExtremeDay({ label, day, icon }: { label: string; day: DayTotals | null; icon: 'up' | 'down' }) {
  const Icon = icon === 'up' ? ArrowUpRight : ArrowDownRight
  if (!day) {
    return (
      <div className="bg-zinc-950/80 px-5 py-4">
        <p className="text-xs text-zinc-500">{label}</p>
        <p className="mt-1.5 text-sm text-zinc-500">—</p>
      </div>
    )
  }
  return (
    <Link
      to={`/calendario?dia=${day.dayKey}&mes=${monthOf(day.dayKey)}`}
      className="group bg-zinc-950/80 px-5 py-4 transition-colors hover:bg-zinc-900/80"
    >
      <p className="flex items-center gap-1 text-xs text-zinc-500">
        {label}
        <Icon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </p>
      <p className={cn('tabular mt-1.5 text-2xl font-semibold tracking-tight', day.net > 0 ? 'text-positive' : day.net < 0 ? 'text-negative' : 'text-zinc-100')}>
        {formatSigned(day.net)}
      </p>
      <p className="mt-1 text-xs text-zinc-400 first-letter:uppercase">{formatWeekday(day.dayKey)}</p>
      <p className="tabular text-xs text-zinc-600">
        {day.count} {day.count === 1 ? 'registo' : 'registos'} · {formatSigned(day.positive)} / {formatSigned(day.negative)}
      </p>
    </Link>
  )
}

/** Vista em tabela dos mesmos dados do gráfico (acessibilidade). */
function DataTable({ days }: { days: DayTotals[] }) {
  return (
    <details className="mt-3 text-xs text-zinc-500">
      <summary className="cursor-pointer select-none hover:text-zinc-300">Ver em tabela</summary>
      <div className="mt-2 max-h-64 overflow-auto rounded-lg border border-line">
        <table className="tabular w-full text-left">
          <thead className="sticky top-0 bg-zinc-950 text-zinc-500">
            <tr>
              <th className="px-3 py-2 font-medium">Dia</th>
              <th className="px-3 py-2 text-right font-medium">Positivo</th>
              <th className="px-3 py-2 text-right font-medium">Negativo</th>
              <th className="px-3 py-2 text-right font-medium">Saldo</th>
              <th className="px-3 py-2 text-right font-medium">Registos</th>
            </tr>
          </thead>
          <tbody className="text-zinc-300">
            {[...days].reverse().map((d) => (
              <tr key={d.dayKey} className="border-t border-line">
                <td className="px-3 py-1.5">{formatDayMonth(d.dayKey)}</td>
                <td className="px-3 py-1.5 text-right">{formatSigned(d.positive)}</td>
                <td className="px-3 py-1.5 text-right">{formatSigned(d.negative)}</td>
                <td className="px-3 py-1.5 text-right">{formatSigned(d.net)}</td>
                <td className="px-3 py-1.5 text-right">{d.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
