import { collection, onSnapshot } from 'firebase/firestore'
import type { DaySummary } from '@/domain/types'
import { db } from '@/lib/firebase'

function toDay(data: Record<string, unknown>): DaySummary {
  const n = (k: string) => (typeof data[k] === 'number' ? (data[k] as number) : 0)
  return {
    dayKey: String(data.dayKey),
    positive: n('positive'),
    negative: n('negative'),
    net: n('net'),
    count: n('count'),
    positiveCount: n('positiveCount'),
    negativeCount: n('negativeCount'),
  }
}

/** Todos os dias registados, em tempo real (um documento por dia: barato mesmo ao fim de anos). */
export function subscribeDays(onData: (days: DaySummary[]) => void, onError: (error: Error) => void): () => void {
  return onSnapshot(
    collection(db, 'days'),
    (snap) => onData(snap.docs.map((d) => toDay(d.data()))),
    onError,
  )
}

export { sumDays } from './stats-sum'
