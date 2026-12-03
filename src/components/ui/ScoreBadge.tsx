import { cn, formatSigned } from '@/lib/format'

/** Pontuação com cor e intensidade proporcional ao valor. */
export function ScoreBadge({ score, muted = false, className }: { score: number; muted?: boolean; className?: string }) {
  const tone = score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral'
  return (
    <span
      className={cn(
        'tabular inline-flex h-7 min-w-11 items-center justify-center rounded-lg px-2 text-[13px] font-semibold',
        tone === 'positive' && 'bg-positive/12 text-positive ring-1 ring-positive/20 ring-inset',
        tone === 'negative' && 'bg-negative/12 text-negative ring-1 ring-negative/20 ring-inset',
        tone === 'neutral' && 'bg-white/5 text-zinc-400 ring-1 ring-white/10 ring-inset',
        muted && 'opacity-40 line-through',
        className,
      )}
    >
      {formatSigned(score)}
    </span>
  )
}
