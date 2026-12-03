import { MotionConfig } from 'framer-motion'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { FullScreenSpinner } from '@/components/ui/Spinner'
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider'
import { AccessCheckFailed, AccessDenied, LoginScreen } from '@/features/auth/LoginScreen'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { ComingSoonPage } from '@/features/placeholder/ComingSoonPage'
import { AppShell } from './AppShell'

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      {
        path: 'calendario',
        element: <ComingSoonPage title="Calendário" description="Histórico diário e consulta de acontecimentos." />,
      },
      {
        path: 'estatisticas',
        element: <ComingSoonPage title="Estatísticas" description="Gráficos, médias e tendências." />,
      },
      {
        path: 'historico',
        element: <ComingSoonPage title="Histórico" description="Lista completa de acontecimentos e correções." />,
      },
      {
        path: 'negativo',
        element: <ComingSoonPage title="Karma negativo" description="Contabilização histórica independente." />,
      },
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
