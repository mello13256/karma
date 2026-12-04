import { ArrowLeft, CalendarDays, ChartColumn, LayoutDashboard, ThumbsDown, ThumbsUp, Eye } from 'lucide-react'
import { createContext, use } from 'react'
import { Link } from 'react-router'
import { ShellLayout } from '@/app/AppShell'
import type { NavItem } from '@/app/navigation'
import { DaysProvider } from '@/features/days/DaysProvider'
import { TodayProvider } from '@/features/today/TodayProvider'
import { EventsProvider } from './EventsProvider'

const BaseContext = createContext('')

/** Prefixo das rotas da vista ('' para o Leonardo, '/leonardo' na pré-visualização). */
export function useViewerBase(): string {
  return use(BaseContext)
}

function viewerItems(base: string): NavItem[] {
  const root = base || '/'
  return [
    { to: root, label: 'Resumo', shortLabel: 'Resumo', icon: LayoutDashboard },
    { to: `${base}/acertos`, label: 'Acertos', shortLabel: 'Acertos', icon: ThumbsUp },
    { to: `${base}/criticas`, label: 'Críticas', shortLabel: 'Críticas', icon: ThumbsDown },
    { to: `${base}/graficos`, label: 'Gráficos', shortLabel: 'Gráficos', icon: ChartColumn },
    { to: `${base}/calendario`, label: 'Calendário', shortLabel: 'Calendário', icon: CalendarDays },
  ]
}

/**
 * Área só de leitura do Leonardo: vê tudo o que foi registado sobre ele, sem poder registar nem corrigir.
 * Com `preview`, Meln e Joel abrem a mesma vista em /leonardo.
 */
export function ViewerShell({ preview = false }: { preview?: boolean }) {
  const base = preview ? '/leonardo' : ''
  return (
    <BaseContext value={base}>
      <TodayProvider>
        <DaysProvider>
          <EventsProvider>
            <ShellLayout items={viewerItems(base)} banner={preview ? <PreviewBanner /> : undefined} />
          </EventsProvider>
        </DaysProvider>
      </TodayProvider>
    </BaseContext>
  )
}

function PreviewBanner() {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white/[0.03] px-4 py-2.5 text-xs text-zinc-400">
      <span className="flex items-center gap-2">
        <Eye className="size-3.5" />
        Pré-visualização: é isto que o Leonardo vê. Só leitura.
      </span>
      <Link to="/" className="flex items-center gap-1 text-zinc-300 hover:text-white">
        <ArrowLeft className="size-3.5" /> Voltar
      </Link>
    </div>
  )
}
