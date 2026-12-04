import { useState } from 'react'
import type { DayKey } from '@shared/dates'
import type { DayTotals } from '@shared/stats'
import { useElementWidth } from '@/hooks/useElementWidth'
import { formatMonthShort, formatSigned, formatWeekday } from '@/lib/format'
import { ChartTooltip, TooltipRow } from './ChartTooltip'
import { CHART_COLORS } from './chartUtils'

type Week = { weekStart: DayKey; days: Array<{ dayKey: DayKey; day: DayTotals | undefined } | null> }

const LABEL_W = 26
const TOP = 16
const GAP = 3
const ROW_LABELS = ['Seg', '', 'Qua', '', 'Sex', '', 'Dom']

/** Cor divergente: vermelho ← cinzento → verde, intensidade pelo saldo (satura em ±10). */
function cellColor(day: DayTotals | undefined): string {
  if (!day || day.count === 0) return 'rgb(255 255 255 / 0.05)'
  if (day.net === 0) return `color-mix(in oklab, ${CHART_COLORS.neutral} 45%, transparent)`
  const t = Math.min(1, Math.abs(day.net) / 10)
  const mood = day.net > 0 ? CHART_COLORS.positive : CHART_COLORS.negative
  return `color-mix(in oklab, ${mood} ${30 + t * 70}%, transparent)`
}

/** Mapa de calor por dia (colunas = semanas, linhas = dias da semana). */
export function Heatmap({ weeks, ariaLabel }: { weeks: Week[]; ariaLabel: string }) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<{ w: number; d: number } | null>(null)

  const cell = Math.max(8, Math.min(18, Math.floor((width - LABEL_W) / weeks.length) - GAP))
  const step = cell + GAP
  const height = TOP + 7 * step
  const hovered = hover ? weeks[hover.w]?.days[hover.d] : null

  return (
    <div ref={ref} className="relative" onMouseLeave={() => setHover(null)}>
      {width > 0 && (
        <svg width={LABEL_W + weeks.length * step} height={height} role="img" aria-label={ariaLabel} className="block">
          {weeks.map((w, wi) => {
            const month = w.weekStart.slice(0, 7)
            const prevMonth = weeks[wi - 1]?.weekStart.slice(0, 7)
            return month !== prevMonth && wi < weeks.length - 1 ? (
              <text key={`m-${w.weekStart}`} x={LABEL_W + wi * step} y={10} fontSize={10} fill={CHART_COLORS.text}>
                {formatMonthShort(month)}
              </text>
            ) : null
          })}
          {ROW_LABELS.map((l, i) =>
            l ? (
              <text key={l} x={0} y={TOP + i * step + cell / 2} dy="0.32em" fontSize={9} fill={CHART_COLORS.text}>
                {l}
              </text>
            ) : null,
          )}
          {weeks.map((w, wi) =>
            w.days.map((entry, di) =>
              entry ? (
                <rect
                  key={entry.dayKey}
                  x={LABEL_W + wi * step}
                  y={TOP + di * step}
                  width={cell}
                  height={cell}
                  rx={3}
                  fill={cellColor(entry.day)}
                  stroke={hover?.w === wi && hover.d === di ? '#fafafa' : 'none'}
                  strokeWidth={1.5}
                  onMouseEnter={() => setHover({ w: wi, d: di })}
                  onTouchStart={() => setHover({ w: wi, d: di })}
                />
              ) : null,
            ),
          )}
        </svg>
      )}

      {hover && hovered && (
        <ChartTooltip x={LABEL_W + hover.w * step + cell / 2} y={TOP + hover.d * step + cell / 2} width={width}>
          <p className="mb-1 font-medium text-zinc-200 first-letter:uppercase">{formatWeekday(hovered.dayKey)}</p>
          {!hovered.day || hovered.day.count === 0 ? (
            <p className="text-zinc-500">Sem registos</p>
          ) : (
            <>
              <TooltipRow label="Saldo" value={formatSigned(hovered.day.net)} />
              <TooltipRow label="Acertos" value={`${hovered.day.positiveCount} (${formatSigned(hovered.day.positive)})`} swatch={CHART_COLORS.positive} />
              <TooltipRow label="Críticas" value={`${hovered.day.negativeCount} (${formatSigned(hovered.day.negative)})`} swatch={CHART_COLORS.negative} />
            </>
          )}
        </ChartTooltip>
      )}

      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-zinc-500" aria-hidden>
        <span>Negativo</span>
        {[-10, -5, -2, 0, 2, 5, 10].map((v) => (
          <span
            key={v}
            className="size-2.5 rounded-[3px]"
            style={{
              background: cellColor({ dayKey: '', net: v, count: 1, positive: 0, negative: 0, positiveCount: 0, negativeCount: 0 }),
            }}
          />
        ))}
        <span>Positivo</span>
        <span className="ml-3 size-2.5 rounded-[3px] bg-white/5" />
        <span>Sem registos</span>
      </div>
    </div>
  )
}
