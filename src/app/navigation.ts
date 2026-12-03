import { CalendarDays, ChartLine, History, LayoutDashboard, TrendingDown, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  shortLabel: string
  icon: LucideIcon
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Dashboard', shortLabel: 'Hoje', icon: LayoutDashboard },
  { to: '/calendario', label: 'Calendário', shortLabel: 'Calendário', icon: CalendarDays },
  { to: '/estatisticas', label: 'Estatísticas', shortLabel: 'Stats', icon: ChartLine },
  { to: '/historico', label: 'Histórico', shortLabel: 'Histórico', icon: History },
  { to: '/negativo', label: 'Karma negativo', shortLabel: 'Negativo', icon: TrendingDown },
]
