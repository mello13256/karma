import { useState, type ReactNode } from 'react'
import { useElementWidth } from '@/hooks/useElementWidth'
import { formatAverage, formatSigned } from '@/lib/format'
import { ChartTooltip } from './ChartTooltip'
import { barPath, CHART_COLORS, linear, niceDomain } from './chartUtils'

export interface BarDatum {
  key: string
  value: number
  /** Rótulo curto no eixo X. */
  label: string
  tooltip: ReactNode
  /** Dia futuro: sem barra, só a linha de previsão. */
  forecast?: boolean
}

interface DivergingBarsProps {
  data: BarDatum[]
  height?: number
  /** Mostra o rótulo do eixo X a cada N barras (a última aparece sempre). */
  labelEvery?: number
  ariaLabel: string
  /** Cor única (ex.: só negativo); por omissão a cor segue o sinal. */
  color?: string
  /** Linha cinzenta (tendência + previsão), alinhada com `data`. */
  trend?: Array<number | null>
}

const TREND_COLOR = '#a1a1aa'

const PAD = { top: 12, right: 8, bottom: 24, left: 34 }

/**
 * Colunas a partir de uma linha base no zero: acima é positivo, abaixo negativo.
 * A posição já codifica o sinal; a cor reforça.
 */
export function DivergingBars({ data, height = 200, labelEvery = 5, ariaLabel, color, trend }: DivergingBarsProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)

  const trendValues = (trend ?? []).filter((v): v is number => v !== null)
  const { domain, ticks } = niceDomain([...data.map((d) => d.value), ...trendValues])
  const innerW = Math.max(0, width - PAD.left - PAD.right)
  const innerH = height - PAD.top - PAD.bottom
  const y = linear(domain, [PAD.top + innerH, PAD.top])
  const band = data.length ? innerW / data.length : 0
  const barW = Math.max(2, Math.min(24, band - 2))
  const y0 = y(0)

  const hovered = hover !== null ? data[hover] : undefined

  // Linha de tendência: contínua no passado, tracejada na previsão.
  const firstFuture = data.findIndex((d) => d.forecast)
  const cx = (i: number) => PAD.left + i * band + band / 2
  const points = (trend ?? []).map((v, i) => (v === null ? null : ([cx(i), y(v)] as const)))
  const toPath = (pts: Array<readonly [number, number] | null>) =>
    pts
      .filter((p): p is readonly [number, number] => p !== null)
      .map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px},${py}`)
      .join('')
  const pastPath = toPath(firstFuture === -1 ? points : points.slice(0, firstFuture))
  // A previsão começa no último ponto observado, para a linha não ter um buraco.
  const futurePath = firstFuture > 0 ? toPath(points.slice(firstFuture - 1)) : ''
  const lastTrend = points.at(-1)
  const lastTrendValue = trend?.at(-1)

  return (
    <div ref={ref} className="relative" onMouseLeave={() => setHover(null)}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block">
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(t)}
                y2={y(t)}
                stroke={t === 0 ? CHART_COLORS.axis : CHART_COLORS.grid}
                strokeWidth={1}
              />
              <text
                x={PAD.left - 8}
                y={y(t)}
                dy="0.32em"
                textAnchor="end"
                fontSize={10}
                fill={CHART_COLORS.text}
                className="tabular"
              >
                {formatSigned(t)}
              </text>
            </g>
          ))}

          {firstFuture !== -1 && (
            <g>
              <rect
                x={PAD.left + firstFuture * band}
                y={PAD.top}
                width={(data.length - firstFuture) * band}
                height={innerH}
                fill="rgb(255 255 255 / 0.035)"
                rx={6}
              />
              <text x={PAD.left + firstFuture * band + 6} y={PAD.top + 11} fontSize={10} fill={CHART_COLORS.text}>
                Previsão
              </text>
            </g>
          )}

          {data.map((d, i) => {
            const x = PAD.left + i * band + (band - barW) / 2
            const fill = color ?? (d.value >= 0 ? CHART_COLORS.positive : CHART_COLORS.negative)
            const showLabel = i === data.length - 1 || (data.length - 1 - i) % labelEvery === 0
            return (
              <g key={d.key}>
                <path
                  d={d.forecast ? '' : barPath(x, barW, y0, y(d.value))}
                  fill={fill}
                  opacity={hover === null || hover === i ? 1 : 0.35}
                  style={{ transition: 'opacity 150ms' }}
                />
                {showLabel && (
                  <text
                    x={i === data.length - 1 ? Math.min(x + barW / 2 + 12, width - 2) : x + barW / 2}
                    y={height - 6}
                    textAnchor={i === data.length - 1 ? 'end' : 'middle'}
                    fontSize={10}
                    fill={CHART_COLORS.text}
                    className="tabular"
                  >
                    {d.label}
                  </text>
                )}
                {/* Área de toque maior que a barra */}
                <rect
                  x={PAD.left + i * band}
                  y={PAD.top}
                  width={band}
                  height={innerH}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                  onTouchStart={() => setHover(i)}
                />
              </g>
            )
          })}
          {trend && (
            <g pointerEvents="none">
              <path d={pastPath} fill="none" stroke={TREND_COLOR} strokeOpacity={0.85} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              <path
                d={futurePath}
                fill="none"
                stroke={TREND_COLOR}
                strokeOpacity={0.85}
                strokeWidth={2}
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              {lastTrend && typeof lastTrendValue === 'number' && (
                <>
                  <circle cx={lastTrend[0]} cy={lastTrend[1]} r={4} fill={TREND_COLOR} stroke={CHART_COLORS.surface} strokeWidth={2} />
                  <text
                    x={Math.min(lastTrend[0] + 2, width - 4)}
                    y={lastTrend[1] - 10}
                    textAnchor="end"
                    fontSize={10}
                    fill="#d4d4d8"
                    className="tabular"
                  >
                    {formatAverage(lastTrendValue)}
                  </text>
                </>
              )}
            </g>
          )}
        </svg>
      )}

      {hovered && hover !== null && (
        <ChartTooltip x={PAD.left + hover * band + band / 2} y={PAD.top + innerH / 2} width={width}>
          {hovered.tooltip}
        </ChartTooltip>
      )}
    </div>
  )
}
