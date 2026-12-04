import {
  GoogleAuthProvider,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { isMemberName, roleOf, type AccountName, type MemberName, type Role } from '@shared/karma'
import type { Subject } from '@/domain/types'
import { auth, db } from '@/lib/firebase'

export type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  /** Conta Google válida, mas sem documento em members/{uid}. */
  | { status: 'denied'; user: User }
  /** Não foi possível confirmar o acesso (sem rede na primeira entrada, Firestore em baixo…). */
  | { status: 'error'; user: User }
  | { status: 'ready'; user: User; name: AccountName; role: Role; subject: Subject | null }

interface AuthContextValue {
  state: AuthState
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  retry: () => void
  error: string | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

const POPUP_FALLBACK_CODES = new Set([
  'auth/popup-blocked',
  'auth/operation-not-supported-in-this-environment',
  'auth/web-storage-unsupported',
])

function describeAuthError(code: string): string | null {
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return null
  if (code === 'auth/network-request-failed') return 'Sem ligação. Tenta outra vez quando houver rede.'
  if (code === 'auth/unauthorized-domain') return 'Este domínio não está autorizado no Firebase Authentication.'
  return 'Não foi possível entrar. Tenta novamente.'
}

function parseSubject(data: Record<string, unknown> | undefined): Subject | null {
  const fullName = typeof data?.subjectName === 'string' ? data.subjectName.trim() : ''
  if (!fullName) return null
  const shortName = typeof data?.subjectShortName === 'string' && data.subjectShortName.trim()
    ? data.subjectShortName.trim()
    : (fullName.split(/\s+/)[0] ?? fullName)
  return { fullName, shortName }
}

/** Procura invites/{email}; se existir, cria members/{uid}. Devolve o nome ou null. */
async function acceptInvite(user: User, memberRef: ReturnType<typeof doc>): Promise<string | null> {
  const email = user.email?.toLowerCase()
  if (!email || !user.emailVerified) return null
  try {
    const invite = await getDoc(doc(db, 'invites', email))
    const name = invite.data()?.name
    if (!invite.exists() || !roleOf(name)) return null
    await setDoc(memberRef, { name, email })
    return name
  } catch {
    return null
  }
}

/** Confirma o acesso pelo documento members/{uid} e carrega a configuração partilhada. */
async function resolveMember(user: User): Promise<AuthState> {
  try {
    const memberRef = doc(db, 'members', user.uid)
    const memberSnap = await getDoc(memberRef)
    let name: unknown = memberSnap.data()?.name

    // Primeiro login de uma conta convidada: aceita o convite e cria o próprio membro.
    if (!memberSnap.exists()) {
      name = await acceptInvite(user, memberRef)
    }
    const role = roleOf(name)
    if (!role) return { status: 'denied', user }

    const configSnap = await getDoc(doc(db, 'config', 'app')).catch(() => null)
    return { status: 'ready', user, name: name as AccountName, role, subject: parseSubject(configSnap?.data()) }
  } catch {
    return { status: 'error', user }
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' })
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    getRedirectResult(auth).catch((e: { code?: string }) => setError(describeAuthError(e.code ?? '')))
  }, [])

  useEffect(() => {
    let current = true
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) return setState({ status: 'signedOut' })
      setState({ status: 'loading' })
      resolveMember(user).then((next) => {
        if (current && auth.currentUser?.uid === user.uid) setState(next)
      })
    })
    return () => {
      current = false
      unsubscribe()
    }
  }, [attempt])

  const signIn = useCallback(async () => {
    setError(null)
    try {
      await signInWithPopup(auth, provider)
    } catch (e) {
      const code = (e as { code?: string }).code ?? ''
      if (POPUP_FALLBACK_CODES.has(code)) return signInWithRedirect(auth, provider)
      setError(describeAuthError(code))
    }
  }, [])

  const signOut = useCallback(() => firebaseSignOut(auth), [])
  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  const value = useMemo(() => ({ state, signIn, signOut, retry, error }), [state, signIn, signOut, retry, error])
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth(): AuthContextValue {
  const ctx = use(AuthContext)
  if (!ctx) throw new Error('useAuth fora de <AuthProvider>')
  return ctx
}

/** Sessão ativa (qualquer papel). */
export function useSession(): { user: User; name: AccountName; role: Role; subject: Subject | null } {
  const { state } = useAuth()
  if (state.status !== 'ready') throw new Error('useSession sem sessão ativa')
  return { user: state.user, name: state.name, role: state.role, subject: state.subject }
}

/** Só para componentes de quem regista (Meln, Joel). */
export function useMember(): { user: User; member: MemberName; subject: Subject | null } {
  const { user, name, subject } = useSession()
  if (!isMemberName(name)) throw new Error('useMember fora da área de quem regista')
  return { user, member: name, subject }
}
