/**
 * Datas do karma. Toda a lógica de "dia" é feita em Europe/Lisbon,
 * independentemente do fuso do dispositivo ou do servidor.
 * As regras do Firestore (firestore.rules) aplicam a mesma lógica do lado do servidor.
 */

export const KARMA_TIMEZONE = 'Europe/Lisbon'

/** Chave de dia no formato AAAA-MM-DD. */
export type DayKey = string

export const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const dayKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: KARMA_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** Dia de Lisboa a que um instante pertence. */
export function toDayKey(instant: Date): DayKey {
  const parts = dayKeyFormatter.formatToParts(instant)
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? ''
  return `${pick('year')}-${pick('month')}-${pick('day')}`
}

export function isDayKey(value: unknown): value is DayKey {
  return typeof value === 'string' && DAY_KEY_PATTERN.test(value)
}

/** Converte a chave numa data de calendário (meio-dia UTC, imune a DST). */
export function dayKeyToCalendarDate(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12))
}

/** Soma (ou subtrai) dias de calendário a uma chave. */
export function addDays(key: DayKey, amount: number): DayKey {
  const date = dayKeyToCalendarDate(key)
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}
