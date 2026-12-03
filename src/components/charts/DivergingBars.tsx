import { useState, type ReactNode } from 'react'
import { useElementWidth } from '@/hooks/useElementWidth'
import { formatSigned } from '@/lib/format'
import { ChartTooltip } from './ChartTooltip'
import { barPath, CHART_COLORS, linear, niceDomain } from './chartUtils'

export interface BarDatum {
  key: string
  value: number
  /** Rótulo curto no eixo X. */
  label: string
  tooltip: ReactNode
}

interface DivergingBarsProps {
  data: BarDatum[]
  height?: number
  /** Mostra o rótulo do eixo X a cada N barras (a última aparece sempre). */
  labelEvery?: number
  ariaLabel: string
  /** Cor única (ex.: só negativo); por omissão a cor segue o sinal. */
  color?: string
}

const PAD = { top: 12, right: 8, bottom: 24, left: 34 }

/**
 * Colunas a partir de uma linha base no zero: acima é positivo, abaixo negativo.
 * A posição já codifica o sinal; a cor reforça.
 */
export function DivergingBars({ data, height = 200, labelEvery = 5, ariaLabel, color }: DivergingBarsProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)

  const { domain, ticks } = niceDomain(data.map((d) => d.value))
  const innerW = Math.max(0, width - PAD.left - PAD.right)
  const innerH = height - PAD.top - PAD.bottom
  const y = linear(domain, [PAD.top + innerH, PAD.top])
  const band = data.length ? innerW / data.length : 0
  const barW = Math.max(2, Math.min(24, band - 2))
  const y0 = y(0)

  const hovered = hover !== null ? data[hover] : undefined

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

          {data.map((d, i) => {
            const x = PAD.left + i * band + (band - barW) / 2
            const fill = color ?? (d.value >= 0 ? CHART_COLORS.positive : CHART_COLORS.negative)
            const showLabel = i === data.length - 1 || (data.length - 1 - i) % labelEvery === 0
            return (
              <g key={d.key}>
                <path
                  d={barPath(x, barW, y0, y(d.value))}
                  fill={fill}
                  opacity={hover === null || hover === i ? 1 : 0.35}
                  style={{ transition: 'opacity 150ms' }}
                />
                {showLabel && (
                  <text
                    x={x + barW / 2}
                    y={height - 6}
                    textAnchor="middle"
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
