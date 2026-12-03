import { AnimatePresence } from 'framer-motion'
import { History, Inbox, PencilLine, Search } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { CategoryId, KarmaKind, MemberName } from '@shared/karma'
import { EventItem } from '@/components/EventItem'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ChipGroup } from '@/components/ui/ChipGroup'
import { PageHeader } from '@/components/ui/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import { subscribeRecentEvents } from '@/data/events'
import { CATEGORIES } from '@/domain/categories'
import type { KarmaEvent } from '@/domain/types'
import { useDays } from '@/features/days/DaysProvider'
import { cn, formatSigned, formatWeekday } from '@/lib/format'
import { CorrectionForm, CorrectionHistory } from './CorrectionPanel'

const PAGE = 60

type AuthorFilter = 'all' | MemberName
type KindFilter = 'all' | KarmaKind

export function HistoryPage() {
  const { byKey } = useDays()
  const [max, setMax] = useState(PAGE)
  const [events, setEvents] = useState<KarmaEvent[] | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState(false)

  const [author, setAuthor] = useState<AuthorFilter>('all')
  const [kind, setKind] = useState<KindFilter>('all')
  const [category, setCategory] = useState<'all' | CategoryId>('all')
  const [search, setSearch] = useState('')

  const [editing, setEditing] = useState<string | null>(null)
  const [openHistory, setOpenHistory] = useState<Set<string>>(new Set())
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(
    () =>
      subscribeRecentEvents(
        max,
        (list, more) => {
          setEvents(list)
          setHasMore(more)
        },
        () => setError(true),
      ),
    [max],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (events ?? []).filter(
      (e) =>
        (author === 'all' || e.authorName === author) &&
        (kind === 'all' || e.kind === kind) &&
        (category === 'all' || e.category === category) &&
        (!q || e.description.toLowerCase().includes(q)),
    )
  }, [events, author, kind, category, search])

  const groups = useMemo(() => {
    const out: Array<{ dayKey: string; events: KarmaEvent[] }> = []
    for (const e of filtered) {
      const last = out.at(-1)
      if (last?.dayKey === e.dayKey) last.events.push(e)
      else out.push({ dayKey: e.dayKey, events: [e] })
    }
    return out
  }, [filtered])

  const filtering = author !== 'all' || kind !== 'all' || category !== 'all' || search.trim() !== ''

  function toggleHistory(id: string) {
    setOpenHistory((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Histórico"
        description="Todos os acontecimentos. O original nunca muda: cada correção fica registada com autor e motivo."
      />

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1 basis-56">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Procurar na descrição"
            aria-label="Procurar na descrição"
            className="h-8 w-full rounded-lg border border-line bg-black/30 pr-3 pl-8 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-line-strong focus:outline-none"
          />
        </label>
        <ChipGroup
          ariaLabel="Autor"
          value={author}
          onChange={setAuthor}
          options={[
            { value: 'all', label: 'Todos' },
            { value: 'Meln', label: 'Meln' },
            { value: 'Joel', label: 'Joel' },
          ]}
        />
        <ChipGroup
          ariaLabel="Tipo"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'all', label: 'Tudo' },
            { value: 'positive', label: 'Positivo' },
            { value: 'negative', label: 'Negativo' },
          ]}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as 'all' | CategoryId)}
          aria-label="Categoria"
          className="h-8 rounded-lg border border-line bg-zinc-950 px-2 text-xs text-zinc-300 focus:border-line-strong focus:outline-none"
        >
          <option value="all">Todas as categorias</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {notice && (
        <p role="alert" className="rounded-lg border border-negative/30 bg-negative/10 px-3 py-2 text-xs text-negative">
          {notice}
        </p>
      )}

      {error ? (
        <Card className="px-5 py-6 text-sm text-negative">Não foi possível carregar o histórico.</Card>
      ) : events === null ? (
        <div className="flex justify-center py-16">
          <Spinner className="size-5" />
        </div>
      ) : groups.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 px-5 py-14 text-center">
          <Inbox className="size-5 text-zinc-600" />
          <p className="text-sm text-zinc-400">{filtering ? 'Nenhum acontecimento com estes filtros.' : 'Ainda não há acontecimentos.'}</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {groups.map(({ dayKey, events: dayEvents }) => {
            const day = byKey.get(dayKey)
            return (
              <Card key={dayKey} as="section" aria-label={formatWeekday(dayKey)}>
                <header className="flex items-center justify-between gap-3 px-5 pt-4 pb-1">
                  <h2 className="text-[13px] font-medium text-zinc-300 first-letter:uppercase">{formatWeekday(dayKey)}</h2>
                  {day && (
                    <span
                      className={cn(
                        'tabular text-xs font-semibold',
                        day.net > 0 ? 'text-positive' : day.net < 0 ? 'text-negative' : 'text-zinc-400',
                      )}
                      title="Saldo do dia"
                    >
                      {formatSigned(day.net)}
                    </span>
                  )}
                </header>
                <ul className="px-2 pb-2">
                  <AnimatePresence initial={false}>
                    {dayEvents.map((e) => {
                      const corrections = e.correctionCount ?? 0
                      return (
                        <EventItem
                          key={e.id}
                          event={e}
                          actions={
                            <>
                              {corrections > 0 && (
                                <IconButton
                                  label={openHistory.has(e.id) ? 'Esconder histórico' : `Ver ${corrections} ${corrections === 1 ? 'correção' : 'correções'}`}
                                  active={openHistory.has(e.id)}
                                  onClick={() => toggleHistory(e.id)}
                                >
                                  <History className="size-3.5" />
                                </IconButton>
                              )}
                              {!e.voided && !e.pending && (
                                <IconButton
                                  label="Corrigir"
                                  active={editing === e.id}
                                  onClick={() => setEditing((cur) => (cur === e.id ? null : e.id))}
                                >
                                  <PencilLine className="size-3.5" />
                                </IconButton>
                              )}
                            </>
                          }
                        >
                          {editing === e.id && (
                            <CorrectionForm
                              event={e}
                              onClose={() => setEditing(null)}
                              onError={(m) => {
                                setNotice(m)
                                window.setTimeout(() => setNotice(null), 5000)
                              }}
                            />
                          )}
                          {openHistory.has(e.id) && <CorrectionHistory event={e} />}
                        </EventItem>
                      )
                    })}
                  </AnimatePresence>
                </ul>
              </Card>
            )
          })}

          {hasMore && (
            <div className="flex justify-center">
              <Button onClick={() => setMax((m) => m + PAGE)}>Carregar mais antigos</Button>
            </div>
          )}
          {filtering && hasMore && (
            <p className="text-center text-xs text-zinc-600">Os filtros aplicam-se aos acontecimentos já carregados.</p>
          )}
        </div>
      )}
    </div>
  )
}

function IconButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string
  active?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        'grid size-8 place-items-center rounded-lg transition-colors',
        active ? 'bg-white/10 text-zinc-100' : 'text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200',
      )}
    >
      {children}
    </button>
  )
}
