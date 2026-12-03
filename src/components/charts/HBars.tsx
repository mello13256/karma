import type { LucideIcon } from 'lucide-react'
import { formatSigned } from '@/lib/format'

export interface HBarDatum {
  key: string
  label: string
  value: number
  icon?: LucideIcon
  detail?: string
}

/** Barras horizontais de uma só série (magnitude); valor na ponta, em cor de texto. */
export function HBars({ data, color, ariaLabel }: { data: HBarDatum[]; color: string; ariaLabel: string }) {
  const max = Math.max(1, ...data.map((d) => Math.abs(d.value)))
  return (
    <ul aria-label={ariaLabel} className="space-y-2.5">
      {data.map(({ key, label, value, icon: Icon, detail }) => (
        <li key={key} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-xs sm:grid-cols-[9rem_1fr]">
          <span className="flex min-w-0 items-center gap-1.5 text-zinc-400">
            {Icon && <Icon className="size-3.5 shrink-0" />}
            <span className="truncate">{label}</span>
          </span>
          <span className="flex min-w-0 items-center gap-2" title={detail}>
            <span
              className="h-2.5 rounded-r-[4px]"
              style={{
                width: `${(Math.abs(value) / max) * 100}%`,
                minWidth: value === 0 ? 0 : 3,
                background: color,
              }}
            />
            <span className="tabular shrink-0 font-medium text-zinc-200">{formatSigned(value)}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
