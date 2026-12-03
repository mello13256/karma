import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react'
import { useMemo, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router'
import { addDays, isDayKey, type DayKey } from '@shared/dates'
import { moodOf } from '@shared/karma'
import { addMonths, emptyDay, enumerateDays, monthOf, weekStart, type DayTotals } from '@shared/stats'
import { EventItem } from '@/components/EventItem'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import { useDays } from '@/features/days/DaysProvider'
import { useToday } from '@/features/today/TodayProvider'
import { useDayEvents } from '@/hooks/useDayEvents'
import { cn, formatMonth, formatSigned, formatWeekday } from '@/lib/format'

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

/** Fundo da célula: cor do resultado com intensidade proporcional ao saldo. */
function cellStyle(day: DayTotals | undefined): CSSProperties | undefined {
  if (!day || day.count === 0) return undefined
  const mood = moodOf(day.net)
  if (mood === 'neutral') return { background: 'color-mix(in oklab, var(--color-neutral) 22%, transparent)' }
  const strength = 14 + Math.min(1, Math.abs(day.net) / 10) * 36
  return { background: `color-mix(in oklab, var(--color-${mood}) ${strength}%, transparent)` }
}

export function CalendarPage() {
  const { dayKey: today } = useToday()
  const { byKey, loading } = useDays()
  const [params, setParams] = useSearchParams()

  const paramDay = params.get('dia')
  const selected: DayKey = isDayKey(paramDay) && paramDay <= today ? paramDay : today
  const paramMonth = params.get('mes')
  const month = paramMonth && /^\d{4}-\d{2}$/.test(paramMonth) ? paramMonth : monthOf(selected)

  const cells = useMemo(() => {
    const first = `${month}-01`
    const last = addDays(`${addMonths(month, 1)}-01`, -1)
    return enumerateDays(weekStart(first), addDays(weekStart(last), 6))
  }, [month])

  const monthSummary = useMemo(() => {
    let net = 0
    let count = 0
    let positiveDays = 0
    let negativeDays = 0
    for (const key of cells) {
      if (monthOf(key) !== month) continue
      const d = byKey.get(key)
      if (!d || d.count === 0) continue
      net += d.net
      count += d.count
      if (d.net > 0) positiveDays += 1
      if (d.net < 0) negativeDays += 1
    }
    return { net, count, positiveDays, negativeDays }
  }, [cells, month, byKey])

  function go(next: { dia?: DayKey; mes?: string }) {
    const p = new URLSearchParams(params)
    if (next.dia) p.set('dia', next.dia)
    if (next.mes) p.set('mes', next.mes)
    setParams(p, { replace: true })
  }

  const canGoNext = month < monthOf(today)

  return (
    <div className="space-y-6">
      <PageHeader title="Calendário" description="Cada dia fica guardado à meia-noite. Toca num dia para ver o que aconteceu." />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-5">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <Button variant="ghost" size="sm" aria-label="Mês anterior" onClick={() => go({ mes: addMonths(month, -1) })}>
              <ChevronLeft className="size-4" />
            </Button>
            <div className="text-center">
              <h2 className="text-[15px] font-medium tracking-tight text-zinc-100 first-letter:uppercase">{formatMonth(month)}</h2>
              <p className="tabular mt-0.5 text-xs text-zinc-500">
                {monthSummary.count === 0
                  ? 'Sem registos'
                  : `${formatSigned(monthSummary.net)} · ${monthSummary.positiveDays} ${monthSummary.positiveDays === 1 ? 'dia positivo' : 'dias positivos'} · ${monthSummary.negativeDays} ${monthSummary.negativeDays === 1 ? 'negativo' : 'negativos'}`}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Mês seguinte"
              disabled={!canGoNext}
              onClick={() => go({ mes: addMonths(month, 1) })}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] text-zinc-500">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1" role="grid" aria-label={`Dias de ${formatMonth(month)}`}>
            {cells.map((key) => {
              const inMonth = monthOf(key) === month
              const future = key > today
              const day = byKey.get(key)
              const hasData = !!day && day.count > 0
              const isSelected = key === selected
              const isToday = key === today
              return (
                <button
                  key={key}
                  type="button"
                  role="gridcell"
                  aria-selected={isSelected}
                  aria-label={`${formatWeekday(key)}${hasData ? `, saldo ${formatSigned(day.net)}` : ', sem registos'}`}
                  disabled={future}
                  onClick={() => go({ dia: key, mes: monthOf(key) })}
                  style={inMonth ? cellStyle(day) : undefined}
                  className={cn(
                    'relative flex aspect-square flex-col justify-between rounded-lg p-1.5 text-left transition-[box-shadow,opacity] sm:p-2',
                    !hasData && inMonth && 'bg-white/[0.025]',
                    !inMonth && 'opacity-25',
                    future && 'opacity-30',
                    !future && 'hover:ring-1 hover:ring-white/20',
                    isSelected && 'ring-2 ring-white/70 hover:ring-white/70',
                  )}
                >
                  <span
                    className={cn(
                      'tabular text-[11px] leading-none sm:text-xs',
                      isToday ? 'font-semibold text-white' : 'text-zinc-300',
                    )}
                  >
                    {Number(key.slice(8))}
                    {isToday && <span className="ml-1 inline-block size-1 rounded-full bg-white align-middle" />}
                  </span>
                  {hasData && inMonth && (
                    <span className="tabular self-end text-[10px] leading-none font-semibold text-white/90 sm:text-xs">
                      {formatSigned(day.net)}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-zinc-500" aria-label="Legenda">
            <Legend color="var(--color-positive)" label="Positivo" />
            <Legend color="var(--color-negative)" label="Negativo" />
            <Legend color="var(--color-neutral)" label="Neutro" />
            <Legend color="rgb(255 255 255 / 0.12)" label="Sem registos" />
          </ul>

          {loading && (
            <div className="mt-3 flex justify-center">
              <Spinner />
            </div>
          )}
        </Card>

        <DayDetail dayKey={selected} day={byKey.get(selected)} isToday={selected === today} />
      </div>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className="size-2.5 rounded-[3px]" style={{ background: color }} />
      {label}
    </li>
  )
}

function DayDetail({ dayKey, day, isToday }: { dayKey: DayKey; day: DayTotals | undefined; isToday: boolean }) {
  const { events, loading, error } = useDayEvents(dayKey)
  const totals = day ?? emptyDay(dayKey)

  return (
    <Card className="self-start">
      <CardHeader
        title={formatWeekday(dayKey).replace(/^./, (c) => c.toUpperCase())}
        hint={isToday ? 'Hoje · ainda a decorrer' : 'Dia arquivado'}
        action={loading ? <Spinner /> : undefined}
      />

      <dl className="grid grid-cols-4 gap-px overflow-hidden border-y border-line bg-line">
        <MiniStat label="Saldo" value={formatSigned(totals.net)} tone={totals.net} />
        <MiniStat label="Positivo" value={formatSigned(totals.positive)} tone={1} />
        <MiniStat label="Negativo" value={formatSigned(totals.negative)} tone={-1} />
        <MiniStat label="Registos" value={String(totals.count)} tone={0} />
      </dl>

      {error ? (
        <p className="px-5 py-5 text-sm text-negative">Não foi possível carregar este dia.</p>
      ) : !loading && events.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
          <Inbox className="size-5 text-zinc-600" />
          <p className="text-sm text-zinc-400">Nada registado neste dia.</p>
        </div>
      ) : (
        <ul className="p-2">
          <AnimatePresence initial={false}>
            {events.map((e) => (
              <EventItem key={e.id} event={e} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Card>
  )
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone: number }) {
  return (
    <motion.div className="bg-zinc-950/80 px-4 py-3" layout>
      <dt className="text-[11px] text-zinc-500">{label}</dt>
      <dd
        className={cn(
          'tabular mt-0.5 text-lg font-semibold tracking-tight',
          tone > 0 ? 'text-positive' : tone < 0 ? 'text-negative' : 'text-zinc-100',
        )}
      >
        {value}
      </dd>
    </motion.div>
  )
}
