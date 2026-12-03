import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/format'

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle aria-hidden className={cn('size-4 animate-spin text-zinc-500', className)} />
}

export function FullScreenSpinner() {
  return (
    <div className="relative z-10 grid min-h-dvh place-items-center">
      <Spinner className="size-5" />
    </div>
  )
}
