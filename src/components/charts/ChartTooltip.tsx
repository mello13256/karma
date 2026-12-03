import type { ReactNode } from 'react'

/** Caixa de tooltip posicionada sobre o gráfico (coordenadas relativas ao contentor). */
export function ChartTooltip({
  x,
  y,
  width,
  children,
}: {
  x: number
  y: number
  /** Largura do contentor, para virar o tooltip junto à margem direita. */
  width: number
  children: ReactNode
}) {
  const flip = x > width * 0.62
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-10 min-w-36 rounded-lg border border-line-strong bg-zinc-950/95 px-3 py-2 text-xs shadow-xl backdrop-blur"
      style={{
        left: x,
        top: y,
        transform: `translate(${flip ? 'calc(-100% - 12px)' : '12px'}, -50%)`,
      }}
    >
      {children}
    </div>
  )
}

export function TooltipRow({ label, value, swatch }: { label: string; value: ReactNode; swatch?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-0.5">
      <span className="flex items-center gap-1.5 text-zinc-400">
        {swatch && <span className="size-2 rounded-full" style={{ background: swatch }} />}
        {label}
      </span>
      <span className="tabular font-medium text-zinc-100">{value}</span>
    </div>
  )
}
