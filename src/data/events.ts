import {
  collection,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { toDayKey, type DayKey } from '@shared/dates'
import { dayDeltaOf, signedScore, type MemberName } from '@shared/karma'
import type { NewEventInput } from '@/domain/schemas'
import type { KarmaEvent } from '@/domain/types'
import { db } from '@/lib/firebase'

const eventsCol = collection(db, 'events')

function toEvent(snap: QueryDocumentSnapshot<DocumentData>): KarmaEvent {
  // 'estimate' devolve a hora local enquanto o serverTimestamp ainda não chegou.
  const d = snap.data({ serverTimestamps: 'estimate' })
  const createdAt = d.createdAt instanceof Timestamp ? d.createdAt.toDate() : new Date()
  return {
    id: snap.id,
    kind: d.kind,
    score: d.score,
    category: d.category,
    description: d.description,
    authorId: d.authorId,
    authorName: d.authorName,
    createdAt,
    dayKey: d.dayKey,
    effectiveScore: d.effectiveScore,
    voided: d.voided,
    correctionCount: d.correctionCount,
    pending: snap.metadata.hasPendingWrites,
  }
}

export function subscribeDayEvents(
  dayKey: DayKey,
  onData: (events: KarmaEvent[]) => void,
  onError: (error: Error) => void,
): () => void {
  const q = query(eventsCol, where('dayKey', '==', dayKey), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => onData(snap.docs.map(toEvent)),
    onError,
  )
}

/** Acontecimentos mais recentes (todas as datas). `hasMore` indica que pode haver mais antigos. */
export function subscribeRecentEvents(
  max: number,
  onData: (events: KarmaEvent[], hasMore: boolean) => void,
  onError: (error: Error) => void,
): () => void {
  const q = query(eventsCol, orderBy('createdAt', 'desc'), limit(max))
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => onData(snap.docs.map(toEvent), snap.size >= max),
    onError,
  )
}

/** Todos os acontecimentos, do mais recente para o mais antigo (vista do Leonardo). */
export function subscribeAllEvents(onData: (events: KarmaEvent[]) => void, onError: (error: Error) => void): () => void {
  return onSnapshot(query(eventsCol, orderBy('createdAt', 'desc')), (snap) => onData(snap.docs.map(toEvent)), onError)
}

/** Todos os acontecimentos negativos (anulados incluídos; quem consome decide). */
export function subscribeNegativeEvents(
  onData: (events: KarmaEvent[]) => void,
  onError: (error: Error) => void,
): () => void {
  // Um só filtro de igualdade: não precisa de índice composto.
  return onSnapshot(
    query(eventsCol, where('kind', '==', 'negative')),
    (snap) => onData(snap.docs.map(toEvent).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())),
    onError,
  )
}

export interface Author {
  uid: string
  name: MemberName
}

/**
 * Grava o acontecimento e atualiza o agregado do dia numa única escrita atómica.
 * As regras do Firestore confirmam que o agregado mudou exatamente o valor do acontecimento.
 *
 * Não espera pelo servidor para a interface reagir: o registo aparece logo (pendente)
 * e sincroniza mesmo offline. A Promise só rejeita se o servidor recusar.
 */
export function createEvent(input: NewEventInput, author: Author): Promise<void> {
  const dayKey = toDayKey(new Date())
  const score = signedScore(input.kind, input.magnitude)
  const delta = dayDeltaOf(score)
  const eventRef = doc(eventsCol)

  const batch = writeBatch(db)
  batch.set(eventRef, {
    kind: input.kind,
    score,
    category: input.category,
    description: input.description.trim(),
    authorId: author.uid,
    authorName: author.name,
    createdAt: serverTimestamp(),
    dayKey,
  })
  batch.set(
    doc(db, 'days', dayKey),
    {
      dayKey,
      positive: increment(delta.positive),
      negative: increment(delta.negative),
      net: increment(delta.net),
      count: increment(delta.count),
      positiveCount: increment(delta.positiveCount),
      negativeCount: increment(delta.negativeCount),
      lastEventId: eventRef.id,
    },
    { merge: true },
  )
  return batch.commit()
}
