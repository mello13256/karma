import { Ban, RotateCcw } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { CORRECTION_REASON_MAX, CORRECTION_REASON_MIN, SCORE_MAX, signedScore } from '@shared/karma'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { createCorrection, subscribeCorrections, type Correction } from '@/data/corrections'
import { effectiveScore } from '@/domain/summary'
import type { KarmaEvent } from '@/domain/types'
import { useMember } from '@/features/auth/AuthProvider'
import { cn, formatShortDay, formatSigned, formatTime } from '@/lib/format'
import { toDayKey } from '@shared/dates'

const SCORES = Array.from({ length: SCORE_MAX }, (_, i) => i + 1)

/** Formulário de correção: reavaliar a pontuação ou anular, sempre com motivo. */
export function CorrectionForm({
  event,
  onClose,
  onError,
}: {
  event: KarmaEvent
  onClose: () => void
  onError: (message: string) => void
}) {
  const { user, member } = useMember()
  const reasonId = useId()
  const current = effectiveScore(event)
  const [action, setAction] = useState<'rescore' | 'void'>('rescore')
  const [magnitude, setMagnitude] = useState(Math.abs(current))
  const [reason, setReason] = useState('')

  const newScore = signedScore(event.kind, magnitude)
  const trimmed = reason.trim()
  const valid =
    trimmed.length >= CORRECTION_REASON_MIN &&
    trimmed.length <= CORRECTION_REASON_MAX &&
    (action === 'void' || newScore !== current)
  const accent = event.kind === 'positive' ? 'positive' : 'negative'

  function submit() {
    if (!valid) return
    createCorrection(
      event,
      action === 'void' ? { action: 'void' } : { action: 'rescore', newScore },
      trimmed,
      { uid: user.uid, name: member },
    ).catch(() => onError('O servidor recusou a correção. Recarrega a página e tenta de novo.'))
    onClose()
  }

  return (
    <div className="mt-3 space-y-4 rounded-xl sm:ml-14 border border-line bg-black/30 p-4">
      <div role="radiogroup" aria-label="Tipo de correção" className="grid grid-cols-2 gap-1 rounded-lg bg-black/30 p-1">
        {(
          [
            ['rescore', 'Pontuação', RotateCcw],
            ['void', 'Anular', Ban],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={action === value}
            onClick={() => setAction(value)}
            className={cn(
              'flex h-8 items-center justify-center gap-1.5 rounded-md text-xs transition-colors',
              action === value ? 'bg-white/10 text-zinc-50' : 'text-zinc-500 hover:text-zinc-300',
            )}
          >
            <Icon className="size-3.5" />
            {label}
          </button>
        ))}
      </div>

      {action === 'rescore' ? (
        <fieldset>
          <legend className="mb-2 flex w-full items-baseline justify-between text-xs text-zinc-500">
            <span>
              Nova pontuação <span className="text-zinc-600">(atual {formatSigned(current)})</span>
            </span>
            <span className={cn('tabular text-sm font-semibold', accent === 'positive' ? 'text-positive' : 'text-negative')}>
              {formatSigned(newScore)}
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
                    'tabular h-8 rounded-md text-xs font-medium transition-colors',
                    filled ? (accent === 'positive' ? 'text-zinc-950' : 'text-white') : 'bg-white/[0.04] text-zinc-500 hover:bg-white/[0.08]',
                    n === Math.abs(current) && 'ring-1 ring-white/40 ring-inset',
                  )}
                  style={
                    filled
                      ? { backgroundColor: `color-mix(in oklab, var(--color-${accent}) ${35 + (n / SCORE_MAX) * 65}%, transparent)` }
                      : undefined
                  }
                >
                  {n}
                </button>
              )
            })}
          </div>
        </fieldset>
      ) : (
        <p className="text-xs text-zinc-400">
          O acontecimento deixa de contar ({formatSigned(-current)} no saldo de {formatShortDay(event.dayKey)}), mas continua
          visível no histórico, riscado.
        </p>
      )}

      <div>
        <label htmlFor={reasonId} className="mb-2 flex justify-between text-xs text-zinc-500">
          <span>Motivo da correção</span>
          <span className="tabular">
            {reason.length}/{CORRECTION_REASON_MAX}
          </span>
        </label>
        <textarea
          id={reasonId}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={2}
          placeholder="Porquê esta correção?"
          className="w-full resize-none rounded-lg border border-line bg-black/30 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-line-strong focus:outline-none"
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancelar
        </Button>
        <Button variant="primary" size="sm" disabled={!valid} onClick={submit}>
          {action === 'void' ? 'Anular acontecimento' : `Corrigir para ${formatSigned(newScore)}`}
        </Button>
      </div>
    </div>
  )
}

/** Linha do tempo auditável: o original e cada correção, com autor, data e motivo. */
export function CorrectionHistory({ event }: { event: KarmaEvent }) {
  const [corrections, setCorrections] = useState<Correction[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => subscribeCorrections(event.id, setCorrections, () => setError(true)), [event.id])

  return (
    <div className="mt-3 rounded-xl border border-line bg-black/20 sm:ml-14 px-4 py-3">
      <p className="mb-2 text-[11px] font-medium tracking-wide text-zinc-500 uppercase">Histórico de alterações</p>
      {error ? (
        <p className="text-xs text-negative">Não foi possível carregar as correções.</p>
      ) : corrections === null ? (
        <Spinner />
      ) : (
        <ol className="relative space-y-3 border-l border-line pl-4">
          <TimelineEntry
            when={event.createdAt}
            who={event.authorName}
            title={`Registado com ${formatSigned(event.score)}`}
          />
          {corrections.map((c) => (
            <TimelineEntry
              key={c.id}
              when={c.createdAt}
              who={c.authorName}
              title={
                c.action === 'void'
                  ? `Anulado (valia ${formatSigned(c.previousScore)})`
                  : `${formatSigned(c.previousScore)} → ${formatSigned(c.newScore)}`
              }
              reason={c.reason}
              pending={c.pending}
            />
          ))}
        </ol>
      )}
    </div>
  )
}

function TimelineEntry({
  when,
  who,
  title,
  reason,
  pending,
}: {
  when: Date
  who: string
  title: string
  reason?: string
  pending?: boolean
}) {
  return (
    <li className="relative">
      <span className="absolute top-1.5 -left-[21px] size-2 rounded-full border-2 border-zinc-950 bg-zinc-500" />
      <p className="tabular text-xs text-zinc-200">{title}</p>
      <p className="tabular text-[11px] text-zinc-500">
        {who} · {formatShortDay(toDayKey(when))}, {formatTime(when)}
        {pending && ' · a enviar'}
      </p>
      {reason && <p className="mt-0.5 text-xs text-zinc-400 italic">“{reason}”</p>}
    </li>
  )
}
