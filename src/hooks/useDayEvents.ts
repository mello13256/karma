import { useEffect, useState } from 'react'
import type { DayKey } from '@shared/dates'
import { subscribeDayEvents } from '@/data/events'
import type { KarmaEvent } from '@/domain/types'

/** Acontecimentos de um dia qualquer, em tempo real. */
export function useDayEvents(dayKey: DayKey | null) {
  const [state, setState] = useState<{ key: DayKey; events: KarmaEvent[] } | null>(null)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!dayKey) return
    setError(null)
    return subscribeDayEvents(dayKey, (events) => setState({ key: dayKey, events }), setError)
  }, [dayKey])

  const events = state && state.key === dayKey ? state.events : []
  return { events, loading: !!dayKey && state?.key !== dayKey && !error, error }
}
