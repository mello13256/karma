import { collection, onSnapshot } from 'firebase/firestore'
import type { DayTotals } from '@shared/stats'
import { db } from '@/lib/firebase'

function toDay(id: string, data: Record<string, unknown>): DayTotals {
  const n = (k: string) => (typeof data[k] === 'number' ? (data[k] as number) : 0)
  return {
    dayKey: typeof data.dayKey === 'string' ? data.dayKey : id,
    positive: n('positive'),
    negative: n('negative'),
    net: n('net'),
    count: n('count'),
    positiveCount: n('positiveCount'),
    negativeCount: n('negativeCount'),
  }
}

/** Todos os agregados diários, em tempo real (um documento por dia: barato mesmo ao fim de anos). */
export function subscribeDays(onData: (days: DayTotals[]) => void, onError: (error: Error) => void): () => void {
  return onSnapshot(
    collection(db, 'days'),
    (snap) => onData(snap.docs.map((d) => toDay(d.id, d.data()))),
    onError,
  )
}
