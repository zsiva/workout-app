import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from './LoginForm'
import { AuthProvider, useAuth } from '../../context/AuthContext'

const AuthStatus = () => {
  const { isAuthenticated } = useAuth()
  return <p>{isAuthenticated ? 'Authenticated' : 'Not authenticated'}</p>
}

const renderLoginForm = () =>
  render(
    <AuthProvider>
      <LoginForm />
      <AuthStatus />
    </AuthProvider>,
  )

describe('LoginForm', () => {
  it('does not log in when submitted with empty fields', async () => {
    renderLoginForm()

    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Not authenticated')).toBeInTheDocument()
  })

  it('logs in once both fields are filled', async () => {
    renderLoginForm()

    await userEvent.type(screen.getByLabelText('Email'), 'test@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Authenticated')).toBeInTheDocument()
  })
})
