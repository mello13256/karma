import { useState, type ReactNode } from 'react'
import { useElementWidth } from '@/hooks/useElementWidth'
import { ChartTooltip } from './ChartTooltip'
import { barPath, CHART_COLORS, linear, niceDomain } from './chartUtils'

export interface MirrorDatum {
  key: string
  label: string
  /** Quantidade positiva (desenhada para cima). */
  up: number
  /** Quantidade negativa, em valor absoluto (desenhada para baixo). */
  down: number
  tooltip: ReactNode
}

const PAD = { top: 12, right: 8, bottom: 24, left: 30 }

/** Colunas espelhadas: acertos para cima, críticas para baixo, a partir da mesma linha base. */
export function MirrorBars({
  data,
  height = 200,
  labelEvery = 1,
  ariaLabel,
}: {
  data: MirrorDatum[]
  height?: number
  labelEvery?: number
  ariaLabel: string
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)

  const max = Math.max(1, ...data.map((d) => Math.max(d.up, d.down)))
  const { domain, ticks } = niceDomain([max, -max], 4)
  const innerW = Math.max(0, width - PAD.left - PAD.right)
  const innerH = height - PAD.top - PAD.bottom
  const y = linear(domain, [PAD.top + innerH, PAD.top])
  const band = data.length ? innerW / data.length : 0
  const barW = Math.max(2, Math.min(22, band - 3))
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
              />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={10} fill={CHART_COLORS.text} className="tabular">
                {Math.abs(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const x = PAD.left + i * band + (band - barW) / 2
            const dim = hover !== null && hover !== i ? 0.35 : 1
            return (
              <g key={d.key}>
                {/* 2px de superfície entre as duas barras na linha base */}
                <path d={barPath(x, barW, y0 - 1, y(d.up) - 1)} fill={CHART_COLORS.positive} opacity={dim} />
                <path d={barPath(x, barW, y0 + 1, y(-d.down) + 1)} fill={CHART_COLORS.negative} opacity={dim} />
                {(i % labelEvery === 0 || i === data.length - 1) && (
                  <text x={x + barW / 2} y={height - 6} textAnchor="middle" fontSize={10} fill={CHART_COLORS.text} className="tabular">
                    {d.label}
                  </text>
                )}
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
