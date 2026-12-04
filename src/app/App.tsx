import { MotionConfig } from 'framer-motion'
import { useMemo } from 'react'
import type { Role } from '@shared/karma'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { FullScreenSpinner } from '@/components/ui/Spinner'
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider'
import { AccessCheckFailed, AccessDenied, LoginScreen } from '@/features/auth/LoginScreen'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { CalendarPage } from '@/features/calendar/CalendarPage'
import { HistoryPage } from '@/features/history/HistoryPage'
import { NegativePage } from '@/features/negative/NegativePage'
import { StatsPage } from '@/features/stats/StatsPage'
import { ChartsPage } from '@/features/viewer/ChartsPage'
import { FeedbackPage } from '@/features/viewer/FeedbackPage'
import { OverviewPage } from '@/features/viewer/OverviewPage'
import { ViewerShell } from '@/features/viewer/ViewerShell'
import { AppShell } from './AppShell'

// No GitHub Pages a app vive em /<repositório>/; BASE_URL vem do `base` do Vite.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

/** Páginas da vista só de leitura (Leonardo). */
const viewerPages = [
  { index: true, element: <OverviewPage /> },
  { path: 'acertos', element: <FeedbackPage kind="positive" /> },
  { path: 'criticas', element: <FeedbackPage kind="negative" /> },
  { path: 'graficos', element: <ChartsPage /> },
  { path: 'calendario', element: <CalendarPage /> },
]

/** Meln e Joel: área completa + pré-visualização da vista do Leonardo em /leonardo. */
const createWriterRouter = () =>
  createBrowserRouter([
  { path: 'leonardo', element: <ViewerShell preview />, children: viewerPages },
  {
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'calendario', element: <CalendarPage /> },
      { path: 'estatisticas', element: <StatsPage /> },
      { path: 'historico', element: <HistoryPage /> },
      { path: 'negativo', element: <NegativePage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
], { basename })

/** Leonardo: só a vista de leitura. */
const createViewerRouter = () =>
  createBrowserRouter(
    [{ element: <ViewerShell />, children: [...viewerPages, { path: '*', element: <Navigate to="/" replace /> }] }],
    { basename },
  )

/** Cria só o router do papel da sessão (cada router escuta o histórico do browser). */
function RoleRouter({ role }: { role: Role }) {
  const router = useMemo(() => (role === 'viewer' ? createViewerRouter() : createWriterRouter()), [role])
  return <RouterProvider router={router} />
}

function Gate() {
  const { state } = useAuth()
  switch (state.status) {
    case 'loading':
      return <FullScreenSpinner />
    case 'signedOut':
      return <LoginScreen />
    case 'denied':
      return <AccessDenied email={state.user.email} uid={state.user.uid} />
    case 'error':
      return <AccessCheckFailed />
    case 'ready':
      return <RoleRouter role={state.role} />
  }
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </MotionConfig>
  )
}
