import type { LucideIcon } from 'lucide-react'
import { formatSigned } from '@/lib/format'

export interface ButterflyDatum {
  key: string
  label: string
  icon?: LucideIcon
  /** Soma negativa (≤ 0), desenhada para a esquerda. */
  negative: number
  /** Soma positiva (≥ 0), desenhada para a direita. */
  positive: number
}

/** Por categoria: críticas para a esquerda, acertos para a direita, a partir do centro. */
export function ButterflyBars({ data, ariaLabel }: { data: ButterflyDatum[]; ariaLabel: string }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.positive, -d.negative)))
  return (
    <div role="table" aria-label={ariaLabel} className="text-xs">
      <div role="row" className="mb-2 grid grid-cols-[1fr_7rem_1fr] gap-2 text-[11px] text-zinc-500 sm:grid-cols-[1fr_9rem_1fr]">
        <span role="columnheader" className="flex items-center justify-end gap-1.5">
          <span className="size-2 rounded-full bg-negative" /> Críticas
        </span>
        <span role="columnheader" className="text-center">Categoria</span>
        <span role="columnheader" className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-positive" /> Acertos
        </span>
      </div>
      <div className="space-y-2">
        {data.map(({ key, label, icon: Icon, negative, positive }) => (
          <div key={key} role="row" className="grid grid-cols-[1fr_7rem_1fr] items-center gap-2 sm:grid-cols-[1fr_9rem_1fr]">
            <span role="cell" className="flex items-center justify-end gap-2">
              {negative < 0 && <span className="tabular text-zinc-300">{formatSigned(negative)}</span>}
              <span
                className="h-2.5 rounded-l-[4px] bg-negative"
                style={{ width: `${(-negative / max) * 100}%`, minWidth: negative < 0 ? 3 : 0 }}
              />
            </span>
            <span role="cell" className="flex min-w-0 items-center justify-center gap-1.5 text-zinc-400">
              {Icon && <Icon className="size-3.5 shrink-0" />}
              <span className="truncate">{label}</span>
            </span>
            <span role="cell" className="flex items-center gap-2">
              <span
                className="h-2.5 rounded-r-[4px] bg-positive"
                style={{ width: `${(positive / max) * 100}%`, minWidth: positive > 0 ? 3 : 0 }}
              />
              {positive > 0 && <span className="tabular text-zinc-300">{formatSigned(positive)}</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
