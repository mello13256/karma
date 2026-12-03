import { Hammer } from 'lucide-react'
import { Card } from '@/components/ui/Card'

/** Secções ainda por implementar (próximas etapas). */
export function ComingSoonPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-[28px]">{title}</h1>
        <p className="mt-1 text-sm text-zinc-500">{description}</p>
      </header>
      <Card className="grid place-items-center px-6 py-20 text-center">
        <Hammer className="size-5 text-zinc-600" />
        <p className="mt-3 text-sm text-zinc-400">Em construção</p>
        <p className="mt-1 text-xs text-zinc-600">Os dados já estão a ser guardados para esta secção.</p>
      </Card>
    </div>
  )
}
