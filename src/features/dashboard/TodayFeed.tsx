import { AnimatePresence } from 'framer-motion'
import { Inbox } from 'lucide-react'
import { EventItem } from '@/components/EventItem'
import { Card, CardHeader } from '@/components/ui/Card'
import { Spinner } from '@/components/ui/Spinner'
import { useToday } from '@/features/today/TodayProvider'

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
              <EventItem key={event.id} event={event} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Card>
  )
}
