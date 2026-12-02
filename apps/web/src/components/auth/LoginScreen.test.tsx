import { render, screen } from '@testing-library/react'
import { LoginScreen } from './LoginScreen'
import { AuthProvider } from '../../context/AuthContext'

describe('LoginScreen', () => {
  it('renders the heading and the login form', () => {
    render(
      <AuthProvider>
        <LoginScreen />
      </AuthProvider>,
    )

    expect(screen.getByRole('heading', { name: 'Workout Plan' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument()
  })
})
