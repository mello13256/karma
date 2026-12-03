import { motion } from 'framer-motion'
import { MEMBER_NAMES } from '@shared/karma'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Card } from '@/components/ui/Card'
import { useToday } from '@/features/today/TodayProvider'
import { cn, formatLongDay, formatSigned } from '@/lib/format'

const moodText = {
  positive: 'text-positive',
  negative: 'text-negative',
  neutral: 'text-zinc-200',
} as const

const moodLabel = {
  positive: 'Dia positivo',
  negative: 'Dia negativo',
  neutral: 'Dia neutro',
} as const

export function TodayHero() {
  const { dayKey, summary, mood, loading } = useToday()
  const total = summary.positive + Math.abs(summary.negative)
  const positiveShare = total === 0 ? 0.5 : summary.positive / total

  return (
    <Card translucent className="overflow-hidden p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">Hoje</p>
          <p className="mt-1 text-sm text-zinc-300 first-letter:uppercase">{formatLongDay(dayKey)}</p>
        </div>
        <LiveIndicator syncing={loading} />
      </div>

      <div className="mt-6 flex items-end gap-3">
        <AnimatedNumber
          value={summary.net}
          signed
          className={cn(
            'tabular text-7xl leading-none font-semibold tracking-[-0.04em] transition-colors duration-700 sm:text-8xl',
            moodText[mood],
          )}
        />
        <span className="mb-2 text-sm text-zinc-500">{moodLabel[mood]}</span>
      </div>

      {/* Barra de equilíbrio positivo/negativo */}
      <div className="mt-6 flex h-1.5 gap-1 overflow-hidden rounded-full" aria-hidden>
        {total === 0 ? (
          <div className="h-full w-full rounded-full bg-white/[0.07]" />
        ) : (
          <>
            <motion.div
              className="h-full rounded-full bg-positive"
              initial={false}
              animate={{ flexGrow: positiveShare }}
              transition={{ type: 'spring', stiffness: 80, damping: 20 }}
              style={{ flexBasis: 0 }}
            />
            <motion.div
              className="h-full rounded-full bg-negative"
              initial={false}
              animate={{ flexGrow: 1 - positiveShare }}
              transition={{ type: 'spring', stiffness: 80, damping: 20 }}
              style={{ flexBasis: 0 }}
            />
          </>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-3">
        <Stat label="Positivo" value={summary.positive} tone="positive" signed />
        <Stat label="Negativo" value={summary.negative} tone="negative" signed />
        <Stat label="Registos" value={summary.count} />
      </dl>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
        {MEMBER_NAMES.map((name) => (
          <span
            key={name}
            className="tabular inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1 text-xs text-zinc-400"
          >
            <span className="font-medium text-zinc-200">{name}</span>
            {formatSigned(summary.byAuthor[name])}
          </span>
        ))}
      </div>
    </Card>
  )
}

function Stat({
  label,
  value,
  tone,
  signed = false,
}: {
  label: string
  value: number
  tone?: 'positive' | 'negative'
  signed?: boolean
}) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd
        className={cn(
          'tabular mt-1 text-xl font-semibold tracking-tight',
          tone === 'positive' && 'text-positive',
          tone === 'negative' && 'text-negative',
          !tone && 'text-zinc-100',
        )}
      >
        <AnimatedNumber value={value} signed={signed} />
      </dd>
    </div>
  )
}

function LiveIndicator({ syncing }: { syncing: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-black/20 px-2.5 py-1 text-[11px] text-zinc-400">
      <span className="relative flex size-1.5">
        {!syncing && <span className="absolute inset-0 animate-ping rounded-full bg-positive/60" />}
        <span className={cn('relative size-1.5 rounded-full', syncing ? 'bg-zinc-500' : 'bg-positive')} />
      </span>
      {syncing ? 'A sincronizar' : 'Ao vivo'}
    </span>
  )
}
