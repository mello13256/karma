import { MotionConfig } from 'framer-motion'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { FullScreenSpinner } from '@/components/ui/Spinner'
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider'
import { AccessCheckFailed, AccessDenied, LoginScreen } from '@/features/auth/LoginScreen'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { CalendarPage } from '@/features/calendar/CalendarPage'
import { HistoryPage } from '@/features/history/HistoryPage'
import { NegativePage } from '@/features/negative/NegativePage'
import { StatsPage } from '@/features/stats/StatsPage'
import { AppShell } from './AppShell'

const router = createBrowserRouter([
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
], {
  // No GitHub Pages a app vive em /<repositório>/; BASE_URL vem do `base` do Vite.
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
})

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
      return <RouterProvider router={router} />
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
