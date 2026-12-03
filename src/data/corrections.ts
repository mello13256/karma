import {
  collection,
  doc,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore'
import { correctionDeltaOf, type CorrectionAction, type MemberName } from '@shared/karma'
import { effectiveScore } from '@/domain/summary'
import type { KarmaEvent } from '@/domain/types'
import { db } from '@/lib/firebase'
import type { Author } from './events'

export interface Correction {
  id: string
  eventId: string
  action: CorrectionAction
  previousScore: number
  /** 0 numa anulação. */
  newScore: number
  reason: string
  authorName: MemberName
  createdAt: Date
  pending: boolean
}

const correctionsCol = collection(db, 'corrections')

/** Histórico de correções de um acontecimento, da mais antiga para a mais recente. */
export function subscribeCorrections(
  eventId: string,
  onData: (corrections: Correction[]) => void,
  onError: (error: Error) => void,
): () => void {
  // Só um filtro de igualdade: dispensa índice composto; ordena-se no cliente.
  return onSnapshot(
    query(correctionsCol, where('eventId', '==', eventId)),
    { includeMetadataChanges: true },
    (snap) => {
      const list = snap.docs.map((s) => {
        const d = s.data({ serverTimestamps: 'estimate' })
        return {
          id: s.id,
          eventId: d.eventId,
          action: d.action,
          previousScore: d.previousScore,
          newScore: d.newScore,
          reason: d.reason,
          authorName: d.authorName,
          createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate() : new Date(),
          pending: s.metadata.hasPendingWrites,
        } satisfies Correction
      })
      onData(list.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()))
    },
    onError,
  )
}

export type CorrectionInput = { action: 'void' } | { action: 'rescore'; newScore: number }

/**
 * Grava a correção, atualiza os campos derivados do acontecimento e ajusta o dia original,
 * tudo numa escrita atómica. O original (score, descrição, autor, data) nunca muda.
 */
export function createCorrection(
  event: KarmaEvent,
  input: CorrectionInput,
  reason: string,
  author: Author,
): Promise<void> {
  if (event.voided) return Promise.reject(new Error('Acontecimento já anulado'))

  const previous = effectiveScore(event)
  const newScore = input.action === 'void' ? 0 : input.newScore
  const delta = correctionDeltaOf(event.kind, previous, input.action, newScore)
  const correctionRef = doc(correctionsCol)

  const batch = writeBatch(db)
  batch.set(correctionRef, {
    eventId: event.id,
    action: input.action,
    previousScore: previous,
    newScore,
    reason: reason.trim(),
    authorId: author.uid,
    authorName: author.name,
    createdAt: serverTimestamp(),
  })
  batch.update(doc(db, 'events', event.id), {
    effectiveScore: input.action === 'void' ? previous : newScore,
    voided: input.action === 'void',
    correctionCount: increment(1),
    lastCorrectionId: correctionRef.id,
  })

  const dayUpdate: Record<string, unknown> = { lastCorrectionId: correctionRef.id }
  for (const [key, value] of Object.entries(delta)) {
    if (value !== 0) dayUpdate[key] = increment(value)
  }
  batch.update(doc(db, 'days', event.dayKey), dayUpdate)

  return batch.commit()
}
