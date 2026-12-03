import { useEffect, useState } from 'react'
import { toDayKey, type DayKey } from '@shared/dates'

/**
 * Dia atual em Lisboa. Muda sozinho à meia-noite: verifica a cada 15 s
 * e sempre que a app volta ao primeiro plano (telemóvel acordado, separador reaberto).
 */
export function useLisbonDay(): DayKey {
  const [dayKey, setDayKey] = useState(() => toDayKey(new Date()))

  useEffect(() => {
    const check = () => setDayKey((current) => {
      const next = toDayKey(new Date())
      return next === current ? current : next
    })
    const interval = window.setInterval(check, 15_000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [])

  return dayKey
}
