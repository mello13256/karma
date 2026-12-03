import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/format'

type Variant = 'primary' | 'ghost' | 'subtle'

const variants: Record<Variant, string> = {
  primary:
    'bg-zinc-100 text-zinc-950 hover:bg-white shadow-[0_1px_0_0_rgb(255_255_255/0.4)_inset,0_8px_24px_-12px_rgb(255_255_255/0.35)]',
  subtle: 'bg-surface-strong text-zinc-200 border border-line hover:bg-white/[0.09] hover:text-white',
  ghost: 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'sm' | 'md' | 'lg'
}

export function Button({ variant = 'subtle', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium tracking-tight',
        'transition-[background-color,color,transform,opacity] duration-200 ease-out-soft',
        'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40',
        size === 'sm' && 'h-8 px-3 text-xs',
        size === 'md' && 'h-10 px-4 text-sm',
        size === 'lg' && 'h-12 px-5 text-[15px]',
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}
