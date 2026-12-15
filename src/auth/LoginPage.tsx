import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { TextField } from '../components/TextField.tsx';
import { useFieldErrors } from '../components/useFieldErrors.ts';
import { validateRequired } from '../domain/validation.ts';
import { AuthLayout } from './AuthLayout.tsx';
import { useAuth } from './useAuth.ts';
import '../components/Button.scss';

const FIELDS = ['email', 'password'] as const;

export function LoginPage() {
  const { logIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const { register, check, shown, reportLate } = useFieldErrors(FIELDS);

  const errors = { email: validateRequired(email), password: validateRequired(password) };

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoginError(null);
    if (!check(errors)) return;
    const result = await logIn(email, password);
    if (!result.ok) reportLate('password', () => setLoginError(result.error));
  }

  return (
    <AuthLayout title="Login" intro="Add your details below to get back into the app">
      <form className="auth__form" noValidate onSubmit={handleSubmit}>
        <TextField
          ref={register('email')}
          label="Email address"
          icon="icon-email.svg"
          type="email"
          autoComplete="email"
          placeholder="e.g. alex@email.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setLoginError(null);
          }}
          error={shown(errors.email)}
        />
        <TextField
          ref={register('password')}
          label="Password"
          icon="icon-password.svg"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setLoginError(null);
          }}
          error={shown(errors.password) ?? loginError}
        />
        <button className="button button--block" type="submit">
          Login
        </button>
        <p className="auth__switch">
          Don’t have an account? <Link to="/create-account">Create account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
