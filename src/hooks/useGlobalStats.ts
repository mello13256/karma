import { useEffect, useState } from 'react'
import { subscribeDays, sumDays } from '@/data/stats'
import type { GlobalStats } from '@/domain/types'

export type RemoteState<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; error: Error }

export function useGlobalStats(): RemoteState<GlobalStats | null> {
  const [state, setState] = useState<RemoteState<GlobalStats | null>>({ status: 'loading' })

  useEffect(
    () =>
      subscribeDays(
        (days) => {
          const stats = sumDays(days)
          setState({ status: 'ready', data: stats.count > 0 ? stats : null })
        },
        (error) => setState({ status: 'error', error }),
      ),
    [],
  )

  return state
}
