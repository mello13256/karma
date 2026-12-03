import { dayKeyToCalendarDate, KARMA_TIMEZONE, type DayKey } from '@shared/dates'

const timeFormatter = new Intl.DateTimeFormat('pt-PT', {
  timeZone: KARMA_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
})

// Datas de calendário usam UTC porque a chave já está em hora de Lisboa.
const longDayFormatter = new Intl.DateTimeFormat('pt-PT', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const shortDayFormatter = new Intl.DateTimeFormat('pt-PT', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function formatTime(date: Date): string {
  return timeFormatter.format(date)
}

export function formatLongDay(key: DayKey): string {
  return longDayFormatter.format(dayKeyToCalendarDate(key))
}

export function formatShortDay(key: DayKey): string {
  return shortDayFormatter.format(dayKeyToCalendarDate(key))
}

/** +5, −3, 0 (com sinal de menos tipográfico). */
export function formatSigned(value: number): string {
  if (value > 0) return `+${value}`
  if (value < 0) return `−${Math.abs(value)}`
  return '0'
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

const monthFormatter = new Intl.DateTimeFormat('pt-PT', { timeZone: 'UTC', month: 'long', year: 'numeric' })
const monthShortFormatter = new Intl.DateTimeFormat('pt-PT', { timeZone: 'UTC', month: 'short' })
const dayMonthFormatter = new Intl.DateTimeFormat('pt-PT', { timeZone: 'UTC', day: 'numeric', month: 'short' })
const weekdayFormatter = new Intl.DateTimeFormat('pt-PT', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })

/** "dezembro de 2026" a partir de AAAA-MM. */
export function formatMonth(month: string): string {
  return monthFormatter.format(dayKeyToCalendarDate(`${month}-01`))
}

/** "dez." a partir de AAAA-MM. */
export function formatMonthShort(month: string): string {
  return monthShortFormatter.format(dayKeyToCalendarDate(`${month}-01`)).replace('.', '')
}

/** "3 dez." */
export function formatDayMonth(key: DayKey): string {
  return dayMonthFormatter.format(dayKeyToCalendarDate(key))
}

/** "quinta-feira, 3 de dezembro" */
export function formatWeekday(key: DayKey): string {
  return weekdayFormatter.format(dayKeyToCalendarDate(key))
}

/** Média com uma casa decimal e sinal: +1,4 / −0,3 / 0. */
export function formatAverage(value: number): string {
  const rounded = Math.round(value * 10) / 10
  if (rounded === 0) return '0'
  const text = Math.abs(rounded).toLocaleString('pt-PT', { maximumFractionDigits: 1, minimumFractionDigits: rounded % 1 ? 1 : 0 })
  return rounded > 0 ? `+${text}` : `−${text}`
}
