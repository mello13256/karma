import { useState, type MouseEvent, type ReactNode, type TouchEvent } from 'react'
import { useElementWidth } from '@/hooks/useElementWidth'
import { formatSigned } from '@/lib/format'
import { ChartTooltip } from './ChartTooltip'
import { CHART_COLORS, linear, niceDomain } from './chartUtils'

export interface AreaPoint {
  key: string
  value: number
  label: string
  tooltip: ReactNode
}

interface CumulativeAreaProps {
  data: AreaPoint[]
  height?: number
  color: string
  ariaLabel: string
}

const PAD = { top: 16, right: 48, bottom: 24, left: 40 }

/** Linha de 2px com área a 10%, cruz de leitura e tooltip ao passar o rato. */
export function CumulativeArea({ data, height = 220, color, ariaLabel }: CumulativeAreaProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)

  const { domain, ticks } = niceDomain(data.map((d) => d.value))
  const innerW = Math.max(0, width - PAD.left - PAD.right)
  const innerH = height - PAD.top - PAD.bottom
  const x = linear([0, Math.max(1, data.length - 1)], [PAD.left, PAD.left + innerW])
  const y = linear(domain, [PAD.top + innerH, PAD.top])

  const line = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(d.value)}`).join('')
  const area = data.length ? `${line}L${x(data.length - 1)},${y(0)}L${x(0)},${y(0)}Z` : ''
  const last = data.at(-1)

  function pick(clientX: number, rect: DOMRect) {
    if (!data.length) return
    const rel = clientX - rect.left - PAD.left
    const i = Math.round((rel / (innerW || 1)) * (data.length - 1))
    setHover(Math.max(0, Math.min(data.length - 1, i)))
  }
  const onMove = (e: MouseEvent<SVGRectElement>) => pick(e.clientX, e.currentTarget.ownerSVGElement!.getBoundingClientRect())
  const onTouch = (e: TouchEvent<SVGRectElement>) => {
    const t = e.touches[0]
    if (t) pick(t.clientX, e.currentTarget.ownerSVGElement!.getBoundingClientRect())
  }

  const labelIdx = data.length > 1 ? [0, Math.floor((data.length - 1) / 2), data.length - 1] : [0]
  const hovered = hover !== null ? data[hover] : undefined

  return (
    <div ref={ref} className="relative" onMouseLeave={() => setHover(null)}>
      {width > 0 && data.length > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block">
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={PAD.left}
                x2={PAD.left + innerW}
                y1={y(t)}
                y2={y(t)}
                stroke={t === 0 ? CHART_COLORS.axis : CHART_COLORS.grid}
              />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={10} fill={CHART_COLORS.text}>
                {formatSigned(t)}
              </text>
            </g>
          ))}

          <path d={area} fill={color} opacity={0.1} />
          <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

          {labelIdx.map((i) => (
            <text
              key={i}
              x={x(i)}
              y={height - 6}
              textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}
              fontSize={10}
              fill={CHART_COLORS.text}
            >
              {data[i]?.label}
            </text>
          ))}

          {last && (
            <>
              <circle cx={x(data.length - 1)} cy={y(last.value)} r={4} fill={color} stroke={CHART_COLORS.surface} strokeWidth={2} />
              <text
                x={x(data.length - 1) + 8}
                y={y(last.value)}
                dy="0.32em"
                fontSize={11}
                fontWeight={600}
                fill="#e4e4e7"
                className="tabular"
              >
                {formatSigned(last.value)}
              </text>
            </>
          )}

          {hover !== null && hovered && (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke={CHART_COLORS.axis} />
              <circle cx={x(hover)} cy={y(hovered.value)} r={4.5} fill={color} stroke={CHART_COLORS.surface} strokeWidth={2} />
            </g>
          )}

          <rect
            x={PAD.left}
            y={PAD.top}
            width={innerW}
            height={innerH}
            fill="transparent"
            onMouseMove={onMove}
            onTouchStart={onTouch}
            onTouchMove={onTouch}
          />
        </svg>
      )}

      {hover !== null && hovered && (
        <ChartTooltip x={x(hover)} y={y(hovered.value)} width={width}>
          {hovered.tooltip}
        </ChartTooltip>
      )}
    </div>
  )
}
