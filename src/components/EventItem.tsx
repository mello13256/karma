import { motion } from 'framer-motion'
import { CloudUpload, PencilLine } from 'lucide-react'
import type { ReactNode } from 'react'
import { ScoreBadge } from '@/components/ui/ScoreBadge'
import { categoryMeta } from '@/domain/categories'
import { effectiveScore } from '@/domain/summary'
import type { KarmaEvent } from '@/domain/types'
import { cn, formatShortDay, formatSigned, formatTime } from '@/lib/format'

interface EventItemProps {
  event: KarmaEvent
  /** Mostra a data além da hora (listas que atravessam vários dias). */
  showDate?: boolean
  /** Ações à direita (ex.: botão Corrigir). */
  actions?: ReactNode
  /** Conteúdo expandido por baixo (ex.: histórico de correções). */
  children?: ReactNode
  as?: 'li' | 'div'
}

/** Linha de um acontecimento, partilhada por dashboard, calendário e histórico. */
export function EventItem({ event, showDate = false, actions, children, as = 'li' }: EventItemProps) {
  const { label, icon: Icon } = categoryMeta(event.category)
  const corrected = (event.correctionCount ?? 0) > 0
  const MotionTag = as === 'li' ? motion.li : motion.div

  return (
    <MotionTag
      layout="position"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      className="rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.03]"
    >
      <div className="flex gap-3">
        <ScoreBadge score={event.voided ? event.score : effectiveScore(event)} muted={event.voided} className="mt-0.5" />

        <div className="min-w-0 flex-1">
          <p className={cn('text-sm break-words', event.voided ? 'text-zinc-500 line-through' : 'text-zinc-100')}>
            {event.description}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <Icon className="size-3" />
              {label}
            </span>
            <span className="text-zinc-700">·</span>
            <span className="text-zinc-400">{event.authorName}</span>
            <span className="text-zinc-700">·</span>
            <span className="tabular">
              {showDate && `${formatShortDay(event.dayKey)}, `}
              {formatTime(event.createdAt)}
            </span>
            {event.pending && (
              <span className="inline-flex items-center gap-1" title="A aguardar sincronização">
                <CloudUpload className="size-3" /> a enviar
              </span>
            )}
            {corrected && (
              <span className="inline-flex items-center gap-1 text-amber-300/80" title="Este registo tem correções">
                <PencilLine className="size-3" />
                {event.voided ? 'anulado' : `corrigido (original ${formatSigned(event.score)})`}
              </span>
            )}
          </p>
        </div>

        {actions && <div className="flex shrink-0 items-start gap-1">{actions}</div>}
      </div>
      {children}
    </MotionTag>
  )
}
