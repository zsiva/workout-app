import { LoginForm } from './LoginForm'

export const LoginScreen = () => (
  <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 bg-slate-50 px-4 py-10">
    <h1 className="text-center text-2xl font-bold text-slate-900">Workout Plan</h1>
    <LoginForm />
  </main>
)
