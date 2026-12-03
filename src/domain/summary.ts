import { MEMBER_NAMES, type MemberName } from '@shared/karma'
import type { KarmaEvent } from './types'

/** Pontuação que conta para os totais, já com correções aplicadas. */
export function effectiveScore(event: KarmaEvent): number {
  if (event.voided) return 0
  return event.effectiveScore ?? event.score
}

export interface LiveSummary {
  positive: number
  negative: number
  net: number
  count: number
  byAuthor: Record<MemberName, number>
}

/**
 * Resumo calculado a partir da lista de acontecimentos.
 * Usa a mesma regra do agregado `days/{dayKey}` (dayDeltaOf), por isso os dois batem certo,
 * mas reage instantaneamente (inclui registos pendentes).
 */
export function summarize(events: readonly KarmaEvent[]): LiveSummary {
  const byAuthor = Object.fromEntries(MEMBER_NAMES.map((n) => [n, 0])) as Record<MemberName, number>
  let positive = 0
  let negative = 0
  let count = 0

  for (const event of events) {
    if (event.voided) continue
    const score = effectiveScore(event)
    if (score > 0) positive += score
    else negative += score
    byAuthor[event.authorName] = (byAuthor[event.authorName] ?? 0) + score
    count += 1
  }

  return { positive, negative, net: positive + negative, count, byAuthor }
}
