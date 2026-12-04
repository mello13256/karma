/**
 * Regras de negócio do karma, partilhadas pela app e pelos testes.
 * Ao alterar algo aqui, rever também firestore.rules (que não pode importar código).
 */

export const KARMA_KINDS = ['positive', 'negative'] as const
export type KarmaKind = (typeof KARMA_KINDS)[number]

export const SCORE_MIN = 1
export const SCORE_MAX = 10

export const DESCRIPTION_MAX = 280
export const CORRECTION_REASON_MIN = 3
export const CORRECTION_REASON_MAX = 280

/** Para editar a lista, alterar aqui, em src/domain/categories.ts e em firestore.rules. */
export const CATEGORY_IDS = [
  'atitude',
  'comunicacao',
  'pontualidade',
  'ajuda',
  'humor',
  'compromisso',
  'outro',
] as const
export type CategoryId = (typeof CATEGORY_IDS)[number]

export const MEMBER_NAMES = ['Meln', 'Joel'] as const
export type MemberName = (typeof MEMBER_NAMES)[number]

/** Pontuação com sinal a partir do tipo e da intensidade (1–10). */
export function signedScore(kind: KarmaKind, magnitude: number): number {
  return kind === 'positive' ? magnitude : -magnitude
}

export function kindOfScore(score: number): KarmaKind {
  return score < 0 ? 'negative' : 'positive'
}

export function isValidScore(score: number, kind?: KarmaKind): boolean {
  if (!Number.isInteger(score)) return false
  const magnitude = Math.abs(score)
  if (magnitude < SCORE_MIN || magnitude > SCORE_MAX) return false
  return kind ? kindOfScore(score) === kind : true
}

export type Mood = 'positive' | 'negative' | 'neutral'

export function moodOf(net: number): Mood {
  if (net > 0) return 'positive'
  if (net < 0) return 'negative'
  return 'neutral'
}

export function isMemberName(value: unknown): value is MemberName {
  return typeof value === 'string' && (MEMBER_NAMES as readonly string[]).includes(value)
}

/** A pessoa de referência entra só para ver: não regista nem corrige. */
export const VIEWER_NAME = 'Leonardo' as const
export type AccountName = MemberName | typeof VIEWER_NAME
export type Role = 'writer' | 'viewer'

export function roleOf(name: unknown): Role | null {
  if (isMemberName(name)) return 'writer'
  if (name === VIEWER_NAME) return 'viewer'
  return null
}

/** Quanto um acontecimento soma ao agregado do dia (o que firestore.rules confere). */
export interface DayDelta {
  positive: number
  negative: number
  net: number
  count: number
  positiveCount: number
  negativeCount: number
}

export function dayDeltaOf(score: number): DayDelta {
  return {
    positive: Math.max(score, 0),
    negative: Math.min(score, 0),
    net: score,
    count: 1,
    positiveCount: score > 0 ? 1 : 0,
    negativeCount: score < 0 ? 1 : 0,
  }
}

export type CorrectionAction = 'rescore' | 'void'

/**
 * Quanto uma correção muda o agregado do dia (o que firestore.rules confere).
 * `previous` é a pontuação em vigor; numa anulação o acontecimento deixa de contar.
 */
export function correctionDeltaOf(kind: KarmaKind, previous: number, action: CorrectionAction, newScore: number): DayDelta {
  const next = action === 'void' ? 0 : newScore
  const diff = next - previous
  const removed = action === 'void' ? -1 : 0
  return {
    positive: kind === 'positive' ? diff : 0,
    negative: kind === 'negative' ? diff : 0,
    net: diff,
    count: removed,
    positiveCount: kind === 'positive' ? removed : 0,
    negativeCount: kind === 'negative' ? removed : 0,
  }
}
