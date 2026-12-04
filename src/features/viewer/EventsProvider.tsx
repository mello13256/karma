import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react'
import { subscribeAllEvents } from '@/data/events'
import { effectiveScore } from '@/domain/summary'
import type { KarmaEvent } from '@/domain/types'

interface EventsContextValue {
  /** Todos os acontecimentos que contam (anulados excluídos), mais recentes primeiro. */
  events: KarmaEvent[]
  praise: KarmaEvent[]
  criticism: KarmaEvent[]
  loading: boolean
  error: Error | null
}

const EventsContext = createContext<EventsContextValue | null>(null)

/** Uma única subscrição de todos os acontecimentos para a vista do Leonardo. */
export function EventsProvider({ children }: { children: ReactNode }) {
  const [all, setAll] = useState<KarmaEvent[] | null>(null)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => subscribeAllEvents(setAll, setError), [])

  const value = useMemo(() => {
    const events = (all ?? []).filter((e) => !e.voided)
    return {
      events,
      praise: events.filter((e) => effectiveScore(e) > 0),
      criticism: events.filter((e) => effectiveScore(e) < 0),
      loading: all === null && !error,
      error,
    }
  }, [all, error])

  return <EventsContext value={value}>{children}</EventsContext>
}

export function useEvents(): EventsContextValue {
  const ctx = use(EventsContext)
  if (!ctx) throw new Error('useEvents fora de <EventsProvider>')
  return ctx
}
