import { motion } from 'framer-motion'
import { Check, Copy, ShieldAlert, WifiOff } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { AmbientBackground } from '@/components/AmbientBackground'
import { LogoMark } from '@/components/Logo'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Spinner } from '@/components/ui/Spinner'
import { useAuth } from '@/features/auth/AuthProvider'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  )
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <>
      <AmbientBackground mood="neutral" />
      <div className="relative z-10 grid min-h-dvh place-items-center px-5">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          <Card translucent className="p-8 text-center">
            {children}
          </Card>
        </motion.div>
      </div>
    </>
  )
}

export function LoginScreen() {
  const { signIn, error } = useAuth()
  const [busy, setBusy] = useState(false)

  async function handleSignIn() {
    setBusy(true)
    await signIn()
    setBusy(false)
  }

  return (
    <Frame>
      <LogoMark className="mx-auto size-12" />
      <h1 className="mt-5 text-xl font-semibold tracking-tight text-zinc-50">Karma</h1>
      <p className="mt-1.5 text-sm text-zinc-500">Registo privado</p>

      <Button variant="primary" size="lg" className="mt-8 w-full" onClick={handleSignIn} disabled={busy}>
        {busy ? <Spinner className="text-zinc-600" /> : <GoogleIcon />}
        Entrar com Google
      </Button>

      {error && <p className="mt-4 text-xs text-negative">{error}</p>}
      <p className="mt-6 text-[11px] text-zinc-600">Acesso restrito a membros autorizados.</p>
    </Frame>
  )
}

export function AccessDenied({ email, uid }: { email: string | null; uid: string }) {
  const { signOut } = useAuth()
  const [copied, setCopied] = useState(false)

  async function copyUid() {
    try {
      await navigator.clipboard.writeText(uid)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Sem acesso à área de transferência: o UID continua visível para copiar à mão.
    }
  }

  return (
    <Frame>
      <ShieldAlert className="mx-auto size-8 text-negative" />
      <h1 className="mt-4 text-lg font-semibold tracking-tight text-zinc-50">Sem acesso</h1>
      <p className="mt-2 text-sm text-zinc-500">
        A conta <span className="text-zinc-300">{email}</span> não tem convite para este registo.
      </p>

      <div className="mt-6 rounded-xl border border-line bg-black/30 p-3 text-left">
        <p className="text-[11px] text-zinc-500">O teu UID (para o administrador)</p>
        <div className="mt-1.5 flex items-center gap-2">
          <code className="min-w-0 flex-1 truncate font-mono text-xs text-zinc-200 select-all">{uid}</code>
          <button
            type="button"
            onClick={copyUid}
            aria-label="Copiar UID"
            className="grid size-7 place-items-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100"
          >
            {copied ? <Check className="size-3.5 text-positive" /> : <Copy className="size-3.5" />}
          </button>
        </div>
      </div>

      <Button className="mt-6 w-full" onClick={signOut}>
        Usar outra conta
      </Button>
    </Frame>
  )
}

export function AccessCheckFailed() {
  const { retry, signOut } = useAuth()
  return (
    <Frame>
      <WifiOff className="mx-auto size-8 text-zinc-400" />
      <h1 className="mt-4 text-lg font-semibold tracking-tight text-zinc-50">Não foi possível verificar o acesso</h1>
      <p className="mt-2 text-sm text-zinc-500">Confirma a ligação à internet e tenta de novo.</p>
      <Button variant="primary" className="mt-7 w-full" onClick={retry}>
        Tentar de novo
      </Button>
      <Button variant="ghost" className="mt-2 w-full" onClick={signOut}>
        Terminar sessão
      </Button>
    </Frame>
  )
}
