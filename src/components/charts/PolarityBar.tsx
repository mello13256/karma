import { CHART_COLORS } from './chartUtils'

interface Segment {
  key: string
  label: string
  count: number
  color: string
}

/** Barra 100% com segmentos separados por 2px de superfície, legenda com percentagens. */
export function PolarityBar({ positive, neutral, negative }: { positive: number; neutral: number; negative: number }) {
  const total = positive + neutral + negative
  const segments: Segment[] = [
    { key: 'pos', label: 'Positivos', count: positive, color: CHART_COLORS.positive },
    { key: 'neu', label: 'Neutros', count: neutral, color: CHART_COLORS.neutral },
    { key: 'neg', label: 'Negativos', count: negative, color: CHART_COLORS.negative },
  ]
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0)

  return (
    <div>
      <div className="flex h-3 gap-[2px] overflow-hidden rounded-full" role="img" aria-label="Distribuição dos dias">
        {total === 0 ? (
          <div className="h-full w-full bg-white/[0.07]" />
        ) : (
          segments
            .filter((s) => s.count > 0)
            .map((s) => <div key={s.key} className="h-full" style={{ flexGrow: s.count, flexBasis: 0, background: s.color }} />)
        )}
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3">
        {segments.map((s) => (
          <div key={s.key}>
            <dt className="flex items-center gap-1.5 text-xs text-zinc-500">
              <span className="size-2 rounded-full" style={{ background: s.color }} />
              {s.label}
            </dt>
            <dd className="tabular mt-1 text-xl font-semibold tracking-tight text-zinc-100">
              {pct(s.count)}%
              <span className="ml-1.5 text-xs font-normal text-zinc-500">
                {s.count} {s.count === 1 ? 'dia' : 'dias'}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
