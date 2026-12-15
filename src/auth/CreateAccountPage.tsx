import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { TextField } from '../components/TextField.tsx';
import { useFieldErrors } from '../components/useFieldErrors.ts';
import { validateEmail, validateNewPassword, validatePasswordMatch } from '../domain/validation.ts';
import { AuthLayout } from './AuthLayout.tsx';
import { useAuth } from './useAuth.ts';
import '../components/Button.scss';

const FIELDS = ['email', 'password', 'confirm'] as const;

export function CreateAccountPage() {
  const { createAccount } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accountError, setAccountError] = useState<string | null>(null);
  const { register, check, shown, reportLate } = useFieldErrors(FIELDS);
  const ruleId = useId();

  const errors = {
    email: validateEmail(email),
    password: validateNewPassword(password),
    confirm: validatePasswordMatch(password, confirm),
  };

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!check(errors)) return;
    const result = await createAccount(email, password);
    if (!result.ok) reportLate('email', () => setAccountError(result.error));
  }

  return (
    <AuthLayout title="Create account" intro="Let’s get you started sharing your links!">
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
            setAccountError(null);
          }}
          error={shown(errors.email) ?? accountError}
        />
        <TextField
          ref={register('password')}
          label="Create password"
          icon="icon-password.svg"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={shown(errors.password)}
          describedBy={ruleId}
        />
        <div className="auth__field-group">
          <TextField
            ref={register('confirm')}
            label="Confirm password"
            icon="icon-password.svg"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={shown(errors.confirm)}
          />
          {/* Placed under the last field as in the design; describes the new password */}
          <p className="text-field__hint" id={ruleId}>
            Password must contain at least 8 characters
          </p>
        </div>
        <button className="button button--block" type="submit">
          Create new account
        </button>
        <p className="auth__switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
