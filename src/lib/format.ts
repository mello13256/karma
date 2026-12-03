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
