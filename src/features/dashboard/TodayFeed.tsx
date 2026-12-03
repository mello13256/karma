import { AnimatePresence, motion } from 'framer-motion'
import { CloudUpload, Inbox, PencilLine } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { ScoreBadge } from '@/components/ui/ScoreBadge'
import { Spinner } from '@/components/ui/Spinner'
import { categoryMeta } from '@/domain/categories'
import { effectiveScore } from '@/domain/summary'
import type { KarmaEvent } from '@/domain/types'
import { useToday } from '@/features/today/TodayProvider'
import { formatTime } from '@/lib/format'

export function TodayFeed() {
  const { events, loading, error } = useToday()

  return (
    <Card>
      <CardHeader
        title="Acontecimentos de hoje"
        hint={events.length > 0 ? `${events.length} ${events.length === 1 ? 'registo' : 'registos'}` : undefined}
        action={loading ? <Spinner /> : undefined}
      />

      {error ? (
        <p className="px-5 pb-5 text-sm text-negative">Não foi possível carregar os acontecimentos.</p>
      ) : !loading && events.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-5 pt-4 pb-10 text-center">
          <Inbox className="size-5 text-zinc-600" />
          <p className="text-sm text-zinc-400">Ainda nada hoje.</p>
          <p className="text-xs text-zinc-600">O contador começou a zero à meia-noite.</p>
        </div>
      ) : (
        <ul className="px-2 pb-2">
          <AnimatePresence initial={false}>
            {events.map((event) => (
              <FeedItem key={event.id} event={event} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Card>
  )
}

function FeedItem({ event }: { event: KarmaEvent }) {
  const { label, icon: Icon } = categoryMeta(event.category)
  const corrected = (event.correctionCount ?? 0) > 0

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      className="flex gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.03]"
    >
      <ScoreBadge score={event.voided ? event.score : effectiveScore(event)} muted={event.voided} className="mt-0.5" />

      <div className="min-w-0 flex-1">
        <p className={event.voided ? 'text-sm text-zinc-500 line-through' : 'text-sm text-zinc-100'}>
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
          <span className="tabular">{formatTime(event.createdAt)}</span>
          {event.pending && (
            <span className="inline-flex items-center gap-1 text-zinc-500" title="A aguardar sincronização">
              <CloudUpload className="size-3" /> a enviar
            </span>
          )}
          {corrected && (
            <span className="inline-flex items-center gap-1 text-amber-300/80" title="Este registo tem correções">
              <PencilLine className="size-3" />
              {event.voided ? 'anulado' : `corrigido (original ${event.score > 0 ? '+' : '−'}${Math.abs(event.score)})`}
            </span>
          )}
        </p>
      </div>
    </motion.li>
  )
}
