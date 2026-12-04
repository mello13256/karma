import { motion } from 'framer-motion'
import { ArrowRight, Flame, ThumbsDown, ThumbsUp, Trophy } from 'lucide-react'
import { Link } from 'react-router'
import { holtForecast } from '@shared/forecast'
import { bestStreak, currentStreak } from '@shared/insights'
import { enumerateDays, lastDays, monthOf, weekStart } from '@shared/stats'
import { EventItem } from '@/components/EventItem'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Card, CardHeader } from '@/components/ui/Card'
import { Spinner } from '@/components/ui/Spinner'
import { StatTile, toneOf } from '@/components/ui/StatTile'
import { effectiveScore } from '@/domain/summary'
import type { KarmaEvent } from '@/domain/types'
import { useSession } from '@/features/auth/AuthProvider'
import { useDays } from '@/features/days/DaysProvider'
import { useToday } from '@/features/today/TodayProvider'
import { cn, formatAverage, formatLongDay, formatSigned } from '@/lib/format'
import { useEvents } from './EventsProvider'
import { useViewerBase } from './ViewerShell'

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
})

const moodLabel = { positive: 'Dia positivo', negative: 'Dia negativo', neutral: 'Dia neutro' } as const

export function OverviewPage() {
  const { subject } = useSession()
  const { dayKey: today, summary, mood } = useToday()
  const { days, byKey, stats } = useDays()
  const { praise, criticism, loading } = useEvents()
  const base = useViewerBase()

  const sumRange = (from: string) =>
    enumerateDays(from, today).reduce((s, k) => s + (byKey.get(k)?.net ?? 0), 0)
  const weekNet = sumRange(weekStart(today))
  const monthNet = sumRange(`${monthOf(today)}-01`)

  const streakNow = currentStreak(days, today, (d) => d.net > 0)
  const streakBest = bestStreak(days, (d) => d.net > 0)

  const observed = stats.firstDayKey ? lastDays(days, today, 30).filter((d) => d.dayKey >= stats.firstDayKey!) : []
  const forecastWeek = holtForecast(observed.map((d) => d.net), 7).forecast.reduce((a, b) => a + b, 0)

  const praiseSum = praise.reduce((s, e) => s + effectiveScore(e), 0)
  const criticismSum = criticism.reduce((s, e) => s + effectiveScore(e), 0)
  const totalCount = praise.length + criticism.length
  const praiseShare = totalCount ? praise.length / totalCount : 0.5

  const name = subject?.shortName ?? 'Leonardo'

  return (
    <div className="space-y-6">
      <motion.header {...enter(0)}>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-[28px]">Olá, {name}</h1>
        <p className="mt-1 text-sm text-zinc-500">O teu karma, tal como o Meln e o Joel o têm registado.</p>
      </motion.header>

      <motion.div {...enter(0.05)}>
        <Card translucent className="overflow-hidden p-5 sm:p-7">
          <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">Hoje</p>
          <p className="mt-1 text-sm text-zinc-300 first-letter:uppercase">{formatLongDay(today)}</p>
          <div className="mt-5 flex items-end gap-3">
            <AnimatedNumber
              value={summary.net}
              signed
              className={cn(
                'tabular text-7xl leading-none font-semibold tracking-[-0.04em] transition-colors duration-700 sm:text-8xl',
                mood === 'positive' ? 'text-positive' : mood === 'negative' ? 'text-negative' : 'text-zinc-200',
              )}
            />
            <span className="mb-2 text-sm text-zinc-500">{moodLabel[mood]}</span>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5">
            <Period label="Esta semana" value={weekNet} />
            <Period label="Este mês" value={monthNet} />
            <Period label="Desde sempre" value={stats.net} />
          </dl>
        </Card>
      </motion.div>

      <motion.section {...enter(0.1)} aria-label="Indicadores" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Dias positivos seguidos"
          value={
            <span className="flex items-center gap-2">
              {streakNow} <Flame className={cn('size-5', streakNow > 0 ? 'text-amber-300' : 'text-zinc-600')} />
            </span>
          }
          hint={streakNow === 0 ? 'Começa hoje uma nova sequência' : 'Hoje ainda pode somar'}
        />
        <StatTile
          label="Melhor sequência"
          value={
            <span className="flex items-center gap-2">
              {streakBest} <Trophy className="size-5 text-zinc-500" />
            </span>
          }
          hint={streakBest === 1 ? 'dia' : 'dias seguidos'}
        />
        <StatTile label="Acertos" value={formatSigned(praiseSum)} tone="positive" hint={`${praise.length} registos`} />
        <StatTile label="Críticas" value={formatSigned(criticismSum)} tone="negative" hint={`${criticism.length} registos`} />
      </motion.section>

      <motion.div {...enter(0.15)}>
        <Card className="p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[13px] font-medium text-zinc-300">Acertos e críticas</h2>
            <p className="tabular text-xs text-zinc-500">
              {totalCount === 0 ? 'Ainda sem registos' : `${Math.round(praiseShare * 100)}% acertos · ${Math.round((1 - praiseShare) * 100)}% críticas`}
            </p>
          </div>
          <div className="mt-3 flex h-3 gap-[2px] overflow-hidden rounded-full" role="img" aria-label="Proporção de acertos e críticas">
            {totalCount === 0 ? (
              <div className="h-full w-full bg-white/[0.07]" />
            ) : (
              <>
                {praise.length > 0 && <div className="h-full bg-positive" style={{ flexGrow: praise.length, flexBasis: 0 }} />}
                {criticism.length > 0 && <div className="h-full bg-negative" style={{ flexGrow: criticism.length, flexBasis: 0 }} />}
              </>
            )}
          </div>
          {stats.firstDayKey && (
            <p className="mt-4 text-xs text-zinc-500">
              Previsão para os próximos 7 dias: <span className={cn('tabular font-medium', forecastWeek >= 0 ? 'text-positive' : 'text-negative')}>≈ {formatAverage(forecastWeek)}</span>
              {observed.length < 7 && ' (ainda com poucos dados)'}
            </p>
          )}
        </Card>
      </motion.div>

      <motion.div {...enter(0.2)} className="grid gap-4 lg:grid-cols-2">
        <Latest title="Últimos acertos" icon={ThumbsUp} events={praise} to={`${base}/acertos`} loading={loading} empty="Ainda sem acertos registados." />
        <Latest title="Últimas críticas" icon={ThumbsDown} events={criticism} to={`${base}/criticas`} loading={loading} empty="Nenhuma crítica. Continua assim." />
      </motion.div>
    </div>
  )
}

function Period({ label, value }: { label: string; value: number }) {
  const tone = toneOf(value)
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className={cn('tabular mt-1 text-xl font-semibold tracking-tight', tone === 'positive' ? 'text-positive' : tone === 'negative' ? 'text-negative' : 'text-zinc-100')}>
        <AnimatedNumber value={value} signed />
      </dd>
    </div>
  )
}

function Latest({
  title,
  icon: Icon,
  events,
  to,
  loading,
  empty,
}: {
  title: string
  icon: typeof ThumbsUp
  events: KarmaEvent[]
  to: string
  loading: boolean
  empty: string
}) {
  return (
    <Card>
      <CardHeader
        title={title}
        action={
          loading ? (
            <Spinner />
          ) : (
            <Link to={to} className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-200">
              Ver todos <ArrowRight className="size-3.5" />
            </Link>
          )
        }
      />
      {!loading && events.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-5 pt-2 pb-8 text-center">
          <Icon className="size-5 text-zinc-600" />
          <p className="text-sm text-zinc-500">{empty}</p>
        </div>
      ) : (
        <ul className="px-2 pb-2">
          {events.slice(0, 4).map((e) => (
            <EventItem key={e.id} event={e} showDate />
          ))}
        </ul>
      )}
    </Card>
  )
}
