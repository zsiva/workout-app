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
  it('renders email and password fields', () => {
    renderLoginForm()

    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
  })

  it('logs in when submitted with both fields empty', async () => {
    renderLoginForm()

    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Authenticated')).toBeInTheDocument()
  })

  it('logs in when submitted with fields filled in too', async () => {
    renderLoginForm()

    await userEvent.type(screen.getByLabelText('Email'), 'test@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Authenticated')).toBeInTheDocument()
  })
})
