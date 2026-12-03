import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/format'

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'section' | 'div' | 'article'
  translucent?: boolean
}

/** Superfície base. `translucent` usa vidro fosco: reservar para 1–2 elementos por ecrã. */
export function Card({ as: Tag = 'section', translucent = false, className, ...props }: CardProps) {
  return (
    <Tag
      className={cn(
        'relative rounded-2xl border border-line',
        translucent
          ? 'bg-white/[0.04] shadow-[0_1px_0_0_rgb(255_255_255/0.06)_inset,0_20px_60px_-30px_rgb(0_0_0/0.8)] backdrop-blur-xl'
          : 'bg-zinc-950/60 shadow-[0_1px_0_0_rgb(255_255_255/0.04)_inset]',
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({ title, hint, action }: { title: string; hint?: ReactNode; action?: ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
      <div className="min-w-0">
        <h2 className="text-[13px] font-medium tracking-tight text-zinc-300">{title}</h2>
        {hint && <p className="mt-0.5 truncate text-xs text-zinc-500">{hint}</p>}
      </div>
      {action}
    </header>
  )
}
