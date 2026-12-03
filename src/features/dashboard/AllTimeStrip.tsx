import { TrendingDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Card, CardHeader } from '@/components/ui/Card'
import { Spinner } from '@/components/ui/Spinner'
import { useGlobalStats } from '@/hooks/useGlobalStats'
import { cn, formatShortDay } from '@/lib/format'

/** Totais históricos: soma dos agregados `days/*` (hoje incluído). */
export function AllTimeStrip() {
  const state = useGlobalStats()
  const stats = state.status === 'ready' ? state.data : null

  return (
    <Card>
      <CardHeader
        title="Desde o início"
        hint={stats?.firstDayKey ? `Desde ${formatShortDay(stats.firstDayKey)}` : 'Sem registos ainda'}
        action={state.status === 'loading' ? <Spinner /> : undefined}
      />
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-b-2xl border-t border-line bg-line">
        <Cell label="Saldo histórico" value={stats?.net ?? 0} signed tone={toneOf(stats?.net ?? 0)} />
        <Cell label="Registos" value={stats?.count ?? 0} />
        <Cell label="Total positivo" value={stats?.positive ?? 0} signed tone="positive" />
        <Link to="/negativo" className="group bg-zinc-950/80 transition-colors hover:bg-zinc-900/80">
          <Cell
            label={
              <span className="inline-flex items-center gap-1">
                Karma negativo <TrendingDown className="size-3 transition-transform group-hover:translate-y-0.5" />
              </span>
            }
            value={stats?.negative ?? 0}
            signed
            tone="negative"
            bare
          />
        </Link>
      </dl>
      {state.status === 'error' && (
        <p className="px-5 py-3 text-xs text-negative">Não foi possível carregar os totais.</p>
      )}
    </Card>
  )
}

function toneOf(n: number) {
  return n > 0 ? 'positive' : n < 0 ? 'negative' : undefined
}

function Cell({
  label,
  value,
  signed = false,
  tone,
  bare = false,
}: {
  label: ReactNode
  value: number
  signed?: boolean
  tone?: 'positive' | 'negative'
  bare?: boolean
}) {
  return (
    <div className={cn('px-5 py-4', !bare && 'bg-zinc-950/80')}>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd
        className={cn(
          'tabular mt-1 text-2xl font-semibold tracking-tight',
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
