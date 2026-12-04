import { AnimatePresence } from 'framer-motion'
import { Inbox } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { CategoryId } from '@shared/karma'
import { EventItem } from '@/components/EventItem'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ChipGroup } from '@/components/ui/ChipGroup'
import { PageHeader } from '@/components/ui/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import { StatTile } from '@/components/ui/StatTile'
import { CATEGORIES, categoryMeta } from '@/domain/categories'
import { effectiveScore } from '@/domain/summary'
import { cn, formatAverage, formatSigned } from '@/lib/format'
import { useEvents } from './EventsProvider'

const PAGE = 40

const COPY = {
  positive: {
    title: 'Acertos',
    description: 'Tudo o que fizeste bem, segundo o Meln e o Joel.',
    empty: 'Ainda não há acertos registados.',
    tone: 'positive' as const,
  },
  negative: {
    title: 'Críticas',
    description: 'O que correu menos bem. Cada crítica tem a categoria e a intensidade que lhe deram.',
    empty: 'Nenhuma crítica registada.',
    tone: 'negative' as const,
  },
}

/** Lista só de leitura de acertos (positivos) ou críticas (negativos). */
export function FeedbackPage({ kind }: { kind: 'positive' | 'negative' }) {
  const { praise, criticism, loading, error } = useEvents()
  const source = kind === 'positive' ? praise : criticism
  const copy = COPY[kind]

  const [category, setCategory] = useState<'all' | CategoryId>('all')
  const [sort, setSort] = useState<'recent' | 'strong'>('recent')
  const [max, setMax] = useState(PAGE)

  const counts = useMemo(() => {
    const map = new Map<CategoryId, number>()
    for (const e of source) map.set(e.category, (map.get(e.category) ?? 0) + 1)
    return map
  }, [source])

  const list = useMemo(() => {
    const filtered = category === 'all' ? source : source.filter((e) => e.category === category)
    return sort === 'recent'
      ? filtered
      : [...filtered].sort((a, b) => Math.abs(effectiveScore(b)) - Math.abs(effectiveScore(a)) || b.createdAt.getTime() - a.createdAt.getTime())
  }, [source, category, sort])

  const total = source.reduce((s, e) => s + effectiveScore(e), 0)
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]

  return (
    <div className="space-y-6">
      <PageHeader title={copy.title} description={copy.description} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Resumo">
        <StatTile label="Total" value={formatSigned(total)} tone={copy.tone} />
        <StatTile label="Registos" value={source.length} />
        <StatTile label="Média por registo" value={formatAverage(source.length ? total / source.length : 0)} tone={copy.tone} />
        <StatTile
          label="Categoria mais frequente"
          value={<span className="text-lg">{top ? categoryMeta(top[0]).label : '—'}</span>}
          hint={top ? `${top[1]} ${top[1] === 1 ? 'registo' : 'registos'}` : undefined}
        />
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-1 flex-wrap gap-1.5">
          <CategoryChip active={category === 'all'} onClick={() => setCategory('all')} label="Todas" count={source.length} />
          {CATEGORIES.filter((c) => counts.has(c.id)).map((c) => (
            <CategoryChip
              key={c.id}
              active={category === c.id}
              onClick={() => setCategory(c.id)}
              label={c.label}
              icon={c.icon}
              count={counts.get(c.id) ?? 0}
            />
          ))}
        </div>
        <ChipGroup
          ariaLabel="Ordenar"
          value={sort}
          onChange={setSort}
          options={[
            { value: 'recent', label: 'Recentes' },
            { value: 'strong', label: 'Mais fortes' },
          ]}
        />
      </div>

      {error ? (
        <Card className="px-5 py-6 text-sm text-negative">Não foi possível carregar os registos.</Card>
      ) : loading ? (
        <div className="flex justify-center py-16">
          <Spinner className="size-5" />
        </div>
      ) : list.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 px-5 py-14 text-center">
          <Inbox className="size-5 text-zinc-600" />
          <p className="text-sm text-zinc-400">{copy.empty}</p>
        </Card>
      ) : (
        <Card>
          <ul className="p-2">
            <AnimatePresence initial={false}>
              {list.slice(0, max).map((e) => (
                <EventItem key={e.id} event={e} showDate />
              ))}
            </AnimatePresence>
          </ul>
          {list.length > max && (
            <div className="flex justify-center pb-4">
              <Button size="sm" onClick={() => setMax((m) => m + PAGE)}>
                Mostrar mais
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}

function CategoryChip({
  active,
  onClick,
  label,
  count,
  icon: Icon,
}: {
  active: boolean
  onClick: () => void
  label: string
  count: number
  icon?: (typeof CATEGORIES)[number]['icon']
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs transition-colors',
        active ? 'border-white/20 bg-white/10 text-zinc-50' : 'border-line text-zinc-400 hover:border-line-strong hover:text-zinc-200',
      )}
    >
      {Icon && <Icon className="size-3.5" />}
      {label}
      <span className="tabular text-zinc-500">{count}</span>
    </button>
  )
}
