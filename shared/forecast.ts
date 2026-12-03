/**
 * Previsão simples do saldo diário: suavização exponencial de Holt com tendência amortecida.
 * - `level` acompanha o valor típico recente;
 * - `trend` acompanha a inclinação, mas é amortecida (phi < 1) para não extrapolar demais
 *   com poucos dados — a previsão converge para um patamar em vez de subir/descer para sempre.
 */
export interface ForecastOptions {
  /** Peso dos dados novos no nível (0–1). */
  alpha?: number
  /** Peso dos dados novos na tendência (0–1). */
  beta?: number
  /** Amortecimento da tendência (0–1). */
  phi?: number
}

export interface ForecastResult {
  /** Valor suavizado para cada dia observado (a "linha de tendência" no passado). */
  fitted: number[]
  /** Previsão para os próximos dias. */
  forecast: number[]
}

export function holtForecast(values: readonly number[], horizon: number, options: ForecastOptions = {}): ForecastResult {
  const { alpha = 0.3, beta = 0.1, phi = 0.85 } = options
  if (values.length === 0) return { fitted: [], forecast: Array.from({ length: horizon }, () => 0) }

  let level = values[0]!
  let trend = values.length > 1 ? (values[values.length - 1]! - values[0]!) / (values.length - 1) / 2 : 0
  const fitted: number[] = [level]

  for (let i = 1; i < values.length; i++) {
    const value = values[i]!
    const prevLevel = level
    level = alpha * value + (1 - alpha) * (prevLevel + phi * trend)
    trend = beta * (level - prevLevel) + (1 - beta) * phi * trend
    fitted.push(level)
  }

  const forecast: number[] = []
  let damp = 0
  for (let h = 1; h <= horizon; h++) {
    damp += phi ** h
    forecast.push(level + damp * trend)
  }
  return { fitted, forecast }
}
