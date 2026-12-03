import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react'
import { computeStats, type DayTotals, type KarmaStats } from '@shared/stats'
import { subscribeDays } from '@/data/days'
import { useToday } from '@/features/today/TodayProvider'

interface DaysContextValue {
  /** Agregados por dia (só existem dias com registos). */
  days: DayTotals[]
  byKey: ReadonlyMap<string, DayTotals>
  stats: KarmaStats
  loading: boolean
  error: Error | null
}

const DaysContext = createContext<DaysContextValue | null>(null)

/** Uma única subscrição de days/* partilhada por calendário, estatísticas e karma negativo. */
export function DaysProvider({ children }: { children: ReactNode }) {
  const { dayKey: today } = useToday()
  const [days, setDays] = useState<DayTotals[] | null>(null)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => subscribeDays(setDays, setError), [])

  const value = useMemo(() => {
    const list = days ?? []
    return {
      days: list,
      byKey: new Map(list.map((d) => [d.dayKey, d])),
      stats: computeStats(list, today),
      loading: days === null && !error,
      error,
    }
  }, [days, today, error])

  return <DaysContext value={value}>{children}</DaysContext>
}

export function useDays(): DaysContextValue {
  const ctx = use(DaysContext)
  if (!ctx) throw new Error('useDays fora de <DaysProvider>')
  return ctx
}
