import { AuthProvider, useAuth } from './context/AuthContext'
import { PlanProvider } from './context/PlanContext'
import { LoginScreen } from './components/auth/LoginScreen'
import { AppContent } from './components/AppContent'

const AppShell = () => {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <LoginScreen />
  }

  return (
    <PlanProvider>
      <AppContent />
    </PlanProvider>
  )
}

const App = () => (
  <AuthProvider>
    <AppShell />
  </AuthProvider>
)

export default App
