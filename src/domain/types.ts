import type { DayKey } from '@shared/dates'
import type { CategoryId, KarmaKind, MemberName } from '@shared/karma'

/**
 * Acontecimento tal como vive no Firestore (coleção `events`). Nunca muda depois de criado.
 * `effectiveScore`, `voided` e `correctionCount` ficam reservados para as correções auditáveis.
 */
export interface KarmaEvent {
  id: string
  kind: KarmaKind
  /** Pontuação original com sinal (−10…−1 ou 1…10). */
  score: number
  category: CategoryId
  description: string
  authorId: string
  authorName: MemberName
  /** Hora do servidor (estimada localmente enquanto o registo está pendente). */
  createdAt: Date
  dayKey: DayKey
  effectiveScore?: number
  voided?: boolean
  correctionCount?: number
  /** Ainda não confirmado pelo servidor (offline ou a enviar). */
  pending: boolean
}

/** Agregado diário (coleção `days`), escrito junto com cada acontecimento e validado pelas regras. */
export interface DaySummary {
  dayKey: DayKey
  positive: number
  /** Soma das pontuações negativas (valor ≤ 0). */
  negative: number
  net: number
  count: number
  positiveCount: number
  negativeCount: number
}

/** Totais históricos (soma de todos os `days`). */
export interface GlobalStats {
  positive: number
  negative: number
  net: number
  count: number
  firstDayKey: DayKey | null
  lastDayKey: DayKey | null
}

/** Pessoa de referência, lida de `config/app` (fica fora do código público). */
export interface Subject {
  fullName: string
  shortName: string
}
