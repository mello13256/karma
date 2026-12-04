import { motion } from 'framer-motion'
import { Eye, LogOut } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { AmbientBackground } from '@/components/AmbientBackground'
import { Logo } from '@/components/Logo'
import { useAuth, useSession } from '@/features/auth/AuthProvider'
import { DaysProvider } from '@/features/days/DaysProvider'
import { TodayProvider, useToday } from '@/features/today/TodayProvider'
import { cn } from '@/lib/format'
import { NAV_ITEMS, type NavItem } from './navigation'

/** Área de quem regista (Meln, Joel). */
export function AppShell() {
  return (
    <TodayProvider>
      <DaysProvider>
        <ShellLayout items={NAV_ITEMS} viewerLink />
      </DaysProvider>
    </TodayProvider>
  )
}

interface ShellLayoutProps {
  items: readonly NavItem[]
  /** Faixa no topo do conteúdo (ex.: aviso de pré-visualização). */
  banner?: ReactNode
  /** Mostra o atalho para a vista do Leonardo. */
  viewerLink?: boolean
}

export function ShellLayout({ items, banner, viewerLink = false }: ShellLayoutProps) {
  const { mood } = useToday()
  const location = useLocation()

  return (
    <>
      <AmbientBackground mood={mood} />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-7xl">
        <Sidebar items={items} viewerLink={viewerLink} />

        <main className="min-w-0 flex-1 px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-12">
          <MobileTopBar viewerLink={viewerLink} />
          {banner}
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <BottomNav items={items} />
    </>
  )
}

function rootOf(items: readonly NavItem[]) {
  return items[0]?.to ?? '/'
}

function Sidebar({ items, viewerLink }: { items: readonly NavItem[]; viewerLink: boolean }) {
  const { subject } = useSession()
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line px-4 py-8 lg:flex">
      <div className="px-2">
        <Logo subtitle={subject?.fullName} />
      </div>

      <nav className="mt-10 flex flex-col gap-0.5" aria-label="Secções">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === rootOf(items)}
            className={({ isActive }) =>
              cn(
                'relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors',
                isActive ? 'text-zinc-50' : 'text-zinc-500 hover:text-zinc-200',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-white/[0.06] ring-1 ring-white/[0.06] ring-inset"
                    transition={{ type: 'spring', stiffness: 400, damping: 36 }}
                  />
                )}
                <Icon className="relative size-4" />
                <span className="relative">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-3">
        {viewerLink && (
          <Link
            to="/leonardo"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-zinc-500 transition-colors hover:bg-white/[0.04] hover:text-zinc-200"
          >
            <Eye className="size-3.5" />
            Ver como {subject?.shortName ?? 'Leonardo'}
          </Link>
        )}
        <UserChip />
      </div>
    </aside>
  )
}

function UserChip({ compact = false }: { compact?: boolean }) {
  const { signOut } = useAuth()
  const { user, name: member } = useSession()

  return (
    <div className={cn('flex items-center gap-3', !compact && 'rounded-xl border border-line bg-white/[0.02] p-2.5')}>
      {user.photoURL ? (
        <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-8 rounded-full ring-1 ring-white/10" />
      ) : (
        <span className="grid size-8 place-items-center rounded-full bg-white/10 text-xs font-semibold">{member[0]}</span>
      )}
      {!compact && (
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-zinc-100">{member}</p>
          <p className="truncate text-[11px] text-zinc-500">{user.email}</p>
        </div>
      )}
      <button
        type="button"
        onClick={signOut}
        aria-label="Terminar sessão"
        className="grid size-8 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
      >
        <LogOut className="size-4" />
      </button>
    </div>
  )
}

function MobileTopBar({ viewerLink }: { viewerLink: boolean }) {
  const { subject } = useSession()
  return (
    <div className="mb-6 flex items-center justify-between lg:hidden">
      <Logo subtitle={subject?.shortName} />
      <div className="flex items-center gap-1">
        {viewerLink && (
          <Link
            to="/leonardo"
            aria-label={`Ver como ${subject?.shortName ?? 'Leonardo'}`}
            className="grid size-8 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
          >
            <Eye className="size-4" />
          </Link>
        )}
        <UserChip compact />
      </div>
    </div>
  )
}

function BottomNav({ items }: { items: readonly NavItem[] }) {
  return (
    <nav
      aria-label="Secções"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-canvas/75 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {items.map(({ to, shortLabel, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === rootOf(items)}
              className={({ isActive }) =>
                cn(
                  'flex h-16 flex-col items-center justify-center gap-1 text-[10px] transition-colors',
                  isActive ? 'text-zinc-50' : 'text-zinc-500',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative grid h-7 w-12 place-items-center">
                    {isActive && (
                      <motion.span
                        layoutId="bottom-active"
                        className="absolute inset-0 rounded-full bg-white/[0.08]"
                        transition={{ type: 'spring', stiffness: 400, damping: 36 }}
                      />
                    )}
                    <Icon className="relative size-[18px]" />
                  </span>
                  {shortLabel}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
