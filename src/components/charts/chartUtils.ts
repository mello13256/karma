/** Escala linear simples. */
export function linear(domain: [number, number], range: [number, number]) {
  const [d0, d1] = domain
  const [r0, r1] = range
  const span = d1 - d0 || 1
  return (v: number) => r0 + ((v - d0) / span) * (r1 - r0)
}

/** Passo "redondo" para marcas de eixo (1, 2, 5, 10, 20…). */
function niceStep(span: number, count: number) {
  const raw = span / Math.max(count, 1)
  const power = 10 ** Math.floor(Math.log10(raw || 1))
  const unit = raw / power
  const nice = unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 5 ? 5 : 10
  return Math.max(1, nice * power)
}

/** Domínio que inclui o zero e acaba em valores redondos, com as marcas do eixo. */
export function niceDomain(values: number[], tickCount = 4): { domain: [number, number]; ticks: number[] } {
  const min = Math.min(0, ...values)
  const max = Math.max(0, ...values)
  if (min === 0 && max === 0) return { domain: [0, 1], ticks: [0] }
  const step = niceStep(max - min, tickCount)
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let t = lo; t <= hi + 1e-9; t += step) ticks.push(Math.round(t))
  return { domain: [lo, hi], ticks }
}

/** Retângulo com cantos de 4px só na ponta dos dados (quadrado na linha base). */
export function barPath(x: number, w: number, yBase: number, yEnd: number, radius = 4): string {
  const h = Math.abs(yEnd - yBase)
  if (h < 0.5) return ''
  const r = Math.min(radius, h, w / 2)
  if (yEnd < yBase) {
    // cresce para cima
    return `M${x},${yBase}V${yEnd + r}Q${x},${yEnd} ${x + r},${yEnd}H${x + w - r}Q${x + w},${yEnd} ${x + w},${yEnd + r}V${yBase}Z`
  }
  // cresce para baixo
  return `M${x},${yBase}V${yEnd - r}Q${x},${yEnd} ${x + r},${yEnd}H${x + w - r}Q${x + w},${yEnd} ${x + w},${yEnd - r}V${yBase}Z`
}

export const CHART_COLORS = {
  positive: 'var(--color-positive)',
  negative: 'var(--color-negative)',
  neutral: 'var(--color-neutral)',
  grid: 'rgb(255 255 255 / 0.07)',
  axis: 'rgb(255 255 255 / 0.16)',
  text: '#a1a1aa',
  surface: '#0b0c0f',
} as const
