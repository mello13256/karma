import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { DayKey } from '@shared/dates'
import { moodOf, type Mood } from '@shared/karma'
import { subscribeDayEvents } from '@/data/events'
import { summarize, type LiveSummary } from '@/domain/summary'
import type { KarmaEvent } from '@/domain/types'
import { useLisbonDay } from '@/hooks/useLisbonDay'

interface TodayContextValue {
  dayKey: DayKey
  events: KarmaEvent[]
  summary: LiveSummary
  mood: Mood
  loading: boolean
  error: Error | null
}

const TodayContext = createContext<TodayContextValue | null>(null)
const NO_EVENTS: KarmaEvent[] = []

/**
 * Estado do dia corrente, partilhado pelo fundo ambiente e pelo dashboard.
 * Quando o dia muda em Lisboa, a subscrição troca e o contador volta a 0.
 */
export function TodayProvider({ children }: { children: ReactNode }) {
  const dayKey = useLisbonDay()
  const [snapshot, setSnapshot] = useState<{ dayKey: DayKey; events: KarmaEvent[] } | null>(null)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    setError(null)
    return subscribeDayEvents(
      dayKey,
      (events) => setSnapshot({ dayKey, events }),
      (e) => setError(e),
    )
  }, [dayKey])

  // Ignora dados de um dia anterior enquanto o novo ainda está a carregar.
  const events = snapshot?.dayKey === dayKey ? snapshot.events : NO_EVENTS
  const loading = snapshot?.dayKey !== dayKey && !error

  const value = useMemo(() => {
    const summary = summarize(events)
    return { dayKey, events, summary, mood: moodOf(summary.net), loading, error }
  }, [dayKey, events, loading, error])

  return <TodayContext value={value}>{children}</TodayContext>
}

export function useToday(): TodayContextValue {
  const ctx = use(TodayContext)
  if (!ctx) throw new Error('useToday fora de <TodayProvider>')
  return ctx
}
