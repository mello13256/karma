import type { ReactNode } from 'react'
import { cn } from '@/lib/format'
import { Card } from './Card'

type Tone = 'positive' | 'negative' | 'neutral'

export function toneOf(value: number): Tone {
  return value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral'
}

/** Número de destaque com rótulo e nota opcional. */
export function StatTile({
  label,
  value,
  tone = 'neutral',
  hint,
  className,
}: {
  label: string
  value: ReactNode
  tone?: Tone
  hint?: ReactNode
  className?: string
}) {
  return (
    <Card className={cn('px-5 py-4', className)}>
      <p className="text-xs text-zinc-500">{label}</p>
      <p
        className={cn(
          'tabular mt-1.5 text-2xl font-semibold tracking-tight',
          tone === 'positive' && 'text-positive',
          tone === 'negative' && 'text-negative',
          tone === 'neutral' && 'text-zinc-100',
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </Card>
  )
}
