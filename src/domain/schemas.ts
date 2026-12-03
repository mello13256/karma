import { z } from 'zod'
import { CATEGORY_IDS, DESCRIPTION_MAX, KARMA_KINDS, SCORE_MAX, SCORE_MIN } from '@shared/karma'

/** Formulário de novo acontecimento (intensidade sem sinal; o sinal vem do tipo). */
export const newEventSchema = z.object({
  kind: z.enum(KARMA_KINDS),
  magnitude: z.int().min(SCORE_MIN).max(SCORE_MAX),
  category: z.enum(CATEGORY_IDS),
  description: z
    .string()
    .trim()
    .min(1, 'Descreve o acontecimento.')
    .max(DESCRIPTION_MAX, `Máximo de ${DESCRIPTION_MAX} caracteres.`),
})

export type NewEventInput = z.infer<typeof newEventSchema>
