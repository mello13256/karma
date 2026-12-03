import { AnimatePresence, motion } from 'framer-motion'
import { Check, Minus, Plus } from 'lucide-react'
import { useId, useState, type FormEvent, type KeyboardEvent } from 'react'
import {
  DESCRIPTION_MAX,
  SCORE_MAX,
  signedScore,
  type CategoryId,
  type KarmaKind,
} from '@shared/karma'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { createEvent } from '@/data/events'
import { CATEGORIES } from '@/domain/categories'
import { newEventSchema } from '@/domain/schemas'
import { useMember } from '@/features/auth/AuthProvider'
import { cn, formatSigned } from '@/lib/format'

const SCORES = Array.from({ length: SCORE_MAX }, (_, i) => i + 1)

export function QuickEntry() {
  const { user, member } = useMember()
  const descriptionId = useId()

  const [kind, setKind] = useState<KarmaKind>('positive')
  const [magnitude, setMagnitude] = useState(3)
  const [category, setCategory] = useState<CategoryId | null>(null)
  const [description, setDescription] = useState('')
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  const parsed = newEventSchema.safeParse({ kind, magnitude, category, description })
  const preview = signedScore(kind, magnitude)

  function flash(next: { type: 'ok' | 'error'; text: string }) {
    setFeedback(next)
    window.setTimeout(() => setFeedback((cur) => (cur === next ? null : cur)), 2600)
  }

  function submit(e?: FormEvent) {
    e?.preventDefault()
    if (!parsed.success) return

    // Não espera pelo servidor: o registo aparece logo no feed e sincroniza em segundo plano.
    createEvent(parsed.data, { uid: user.uid, name: member }).catch(() =>
      flash({ type: 'error', text: 'O servidor recusou o registo. Confere a hora do dispositivo.' }),
    )
    setDescription('')
    setCategory(null)
    flash({ type: 'ok', text: `${formatSigned(preview)} registado` })
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit()
  }

  const accent = kind === 'positive' ? 'positive' : 'negative'

  return (
    <Card>
      <CardHeader title="Registo rápido" hint={`Como ${member}`} />

      <form onSubmit={submit} className="space-y-5 px-5 pb-5">
        {/* Tipo */}
        <div role="radiogroup" aria-label="Tipo de karma" className="grid grid-cols-2 gap-1 rounded-xl bg-black/30 p-1">
          {(['positive', 'negative'] as const).map((k) => {
            const active = kind === k
            const Icon = k === 'positive' ? Plus : Minus
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setKind(k)}
                className={cn(
                  'relative flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition-colors',
                  active ? 'text-zinc-50' : 'text-zinc-500 hover:text-zinc-300',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="kind-pill"
                    className={cn(
                      'absolute inset-0 rounded-lg ring-1 ring-inset',
                      k === 'positive' ? 'bg-positive/15 ring-positive/25' : 'bg-negative/15 ring-negative/25',
                    )}
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  />
                )}
                <Icon className={cn('relative size-4', active && (k === 'positive' ? 'text-positive' : 'text-negative'))} />
                <span className="relative">{k === 'positive' ? 'Positivo' : 'Negativo'}</span>
              </button>
            )
          })}
        </div>

        {/* Intensidade */}
        <fieldset>
          <legend className="mb-2 flex w-full items-baseline justify-between text-xs text-zinc-500">
            <span>Intensidade</span>
            <span className={cn('tabular text-sm font-semibold', accent === 'positive' ? 'text-positive' : 'text-negative')}>
              {formatSigned(preview)}
            </span>
          </legend>
          <div className="grid grid-cols-10 gap-1">
            {SCORES.map((n) => {
              const filled = n <= magnitude
              return (
                <button
                  key={n}
                  type="button"
                  aria-label={`Intensidade ${n}`}
                  aria-pressed={n === magnitude}
                  onClick={() => setMagnitude(n)}
                  className={cn(
                    'tabular h-9 rounded-md text-xs font-medium transition-[background-color,color] duration-200',
                    filled
                      ? accent === 'positive'
                        ? 'text-zinc-950'
                        : 'text-white'
                      : 'bg-white/[0.04] text-zinc-500 hover:bg-white/[0.08] hover:text-zinc-300',
                  )}
                  style={
                    filled
                      ? {
                          backgroundColor: `color-mix(in oklab, var(--color-${accent}) ${35 + (n / SCORE_MAX) * 65}%, transparent)`,
                        }
                      : undefined
                  }
                >
                  {n}
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* Categoria */}
        <fieldset>
          <legend className="mb-2 text-xs text-zinc-500">Categoria</legend>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map(({ id, label, icon: Icon }) => {
              const active = category === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(active ? null : id)}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs transition-colors',
                    active
                      ? 'border-white/20 bg-white/10 text-zinc-50'
                      : 'border-line text-zinc-400 hover:border-line-strong hover:text-zinc-200',
                  )}
                >
                  <Icon className="size-3.5" />
                  {label}
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* Descrição */}
        <div>
          <label htmlFor={descriptionId} className="mb-2 flex justify-between text-xs text-zinc-500">
            <span>Descrição</span>
            <span className={cn('tabular', description.length > DESCRIPTION_MAX && 'text-negative')}>
              {description.length}/{DESCRIPTION_MAX}
            </span>
          </label>
          <textarea
            id={descriptionId}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={onKeyDown}
            rows={3}
            placeholder="O que aconteceu?"
            className="w-full resize-none rounded-xl border border-line bg-black/30 px-3.5 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors focus:border-line-strong focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <AnimatePresence mode="wait">
            {feedback ? (
              <motion.p
                key={feedback.text}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className={cn(
                  'flex items-center gap-1.5 text-xs',
                  feedback.type === 'ok' ? 'text-zinc-300' : 'text-negative',
                )}
                role="status"
              >
                {feedback.type === 'ok' && <Check className="size-3.5 text-positive" />}
                {feedback.text}
              </motion.p>
            ) : (
              <motion.p
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="hidden text-xs text-zinc-600 sm:block"
              >
                Ctrl + Enter para registar
              </motion.p>
            )}
          </AnimatePresence>

          <Button type="submit" variant="primary" disabled={!parsed.success} className="ml-auto">
            Registar <span className="tabular opacity-60">{formatSigned(preview)}</span>
          </Button>
        </div>
      </form>
    </Card>
  )
}
