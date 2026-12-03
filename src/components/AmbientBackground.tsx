import type { Mood } from '@shared/karma'

/** Fundo animado que muda de cor conforme o resultado do dia. */
export function AmbientBackground({ mood }: { mood: Mood }) {
  return (
    <div className="ambient" data-mood={mood} aria-hidden>
      <div className="ambient-blob" data-blob="1" />
      <div className="ambient-blob" data-blob="2" />
      <div className="ambient-blob" data-blob="3" />
    </div>
  )
}
