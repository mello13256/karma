import { useId } from 'react'
import { cn } from '@/lib/format'

/** Marca: um círculo dividido entre positivo e negativo. */
export function LogoMark({ className }: { className?: string }) {
  // IDs únicos: o mesmo logótipo aparece em vários sítios (ex.: sidebar escondida no telemóvel).
  const uid = useId()
  const pos = `${uid}-pos`
  const neg = `${uid}-neg`
  return (
    <svg viewBox="0 0 32 32" className={cn('size-7', className)} aria-hidden>
      <defs>
        <linearGradient id={pos} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6ff0b8" />
          <stop offset="1" stopColor="#1fb57a" />
        </linearGradient>
        <linearGradient id={neg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8a9a" />
          <stop offset="1" stopColor="#e0324d" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="#111317" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" fill="none" stroke="rgb(255 255 255 / 0.1)" />
      <path d="M16 6a10 10 0 0 0 0 20a5 5 0 0 0 0-10a5 5 0 0 1 0-10z" fill={`url(#${pos})`} />
      <path d="M16 6a10 10 0 0 1 0 20a5 5 0 0 0 0-10a5 5 0 0 1 0-10z" fill={`url(#${neg})`} />
    </svg>
  )
}

export function Logo({ subtitle }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      <div className="leading-tight">
        <p className="text-[15px] font-semibold tracking-tight text-zinc-50">Karma</p>
        {subtitle && <p className="text-[11px] text-zinc-500">{subtitle}</p>}
      </div>
    </div>
  )
}
