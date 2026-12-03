import { motion } from 'framer-motion'
import { useMember } from '@/features/auth/AuthProvider'
import { AllTimeStrip } from './AllTimeStrip'
import { QuickEntry } from './QuickEntry'
import { TodayFeed } from './TodayFeed'
import { TodayHero } from './TodayHero'

function greeting(): string {
  const hour = Number(
    new Intl.DateTimeFormat('pt-PT', { timeZone: 'Europe/Lisbon', hour: 'numeric', hour12: false }).format(new Date()),
  )
  if (hour < 6) return 'Boa noite'
  if (hour < 13) return 'Bom dia'
  if (hour < 20) return 'Boa tarde'
  return 'Boa noite'
}

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
})

export function DashboardPage() {
  const { member } = useMember()

  return (
    <div className="space-y-6">
      <motion.header {...enter(0)}>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-[28px]">
          {greeting()}, {member}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">Aqui está o karma de hoje.</p>
      </motion.header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-5">
        <div className="space-y-4 lg:space-y-5">
          <motion.div {...enter(0.05)}>
            <TodayHero />
          </motion.div>
          <motion.div {...enter(0.15)} className="hidden lg:block">
            <TodayFeed />
          </motion.div>
        </div>

        <div className="space-y-4 lg:space-y-5">
          <motion.div {...enter(0.1)}>
            <QuickEntry />
          </motion.div>
          <motion.div {...enter(0.15)} className="lg:hidden">
            <TodayFeed />
          </motion.div>
          <motion.div {...enter(0.2)}>
            <AllTimeStrip />
          </motion.div>
        </div>
      </div>
    </div>
  )
}
