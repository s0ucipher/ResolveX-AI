import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AuthPage({
  admin = false,
  register = false,
}: {
  admin?: boolean;
  register?: boolean;
}) {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { from?: string; message?: string } | null;
  const prefix = admin ? '/admin' : '';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const destination = admin ? '/admin' : '/dashboard';

  const finish = () => {
    const from = state?.from;
    const safeFrom =
      from?.startsWith('/') &&
      !from.startsWith('//') &&
      !/^\/(admin\/)?(login|register)(\/|$)/.test(from) &&
      (admin || !from.startsWith('/admin'));
    navigate(safeFrom ? from! : destination, { replace: true });
  };

  const run = async (action: () => Promise<void>, label: string) => {
    setError('');
    setBusy(label);
    try {
      await action();
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setBusy('');
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (register && password !== confirmation) {
      setError('Passwords do not match. Please check both fields.');
      return;
    }
    if (register && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    void run(async () => {
      if (register) {
        await auth.register(name.trim(), email.trim().toLowerCase(), password);
      } else {
        const user = await auth.login(email.trim().toLowerCase(), password);
        if (admin && user.role !== 'admin') {
          auth.logout();
          throw new Error(
            'This account does not have administrator access. Please use student sign in.'
          );
        }
      }
      finish();
    }, 'submit');
  };

  return (
    <section className="auth-layout">
      <aside className="auth-story">
        <img
          src="/campus.jpg"
          alt="JIS College of Engineering campus"
          width="800"
          height="1100"
        />
        <div className="auth-story-shade" />
        <div className="auth-story-content">
          <p className="eyebrow light">
            {admin
              ? 'For the people who keep campus running'
              : 'For the place you call campus'}
          </p>
          <h2>
            {admin ? (
              <>
                A better view.
                <br />A better response.
              </>
            ) : (
              <>
                Small reports.
                <br />
                Real change.
              </>
            )}
          </h2>
          <p>
            {admin
              ? 'Bring every report, priority, and campus team into one clear workspace.'
              : 'From your first report to the final fix, stay connected to the care of your campus.'}
          </p>
          <div className="auth-story-bottom">
            <ShieldCheck />
            <span>AI assisted. Human reviewed.</span>
          </div>
        </div>
      </aside>
      <div className="auth-form-wrap">
        <Link className="auth-back" to="/">
          <ArrowLeft />
          Back to campus
        </Link>
        <p className="eyebrow">
          {admin ? 'Campus administrator' : 'Student workspace'}
        </p>
        <h1>
          {register ? 'Make yourself at home.' : 'Good to see you.'}
        </h1>
        <p className="auth-description">
          {register
            ? 'Create an account to report, track, and follow through.'
            : 'Sign in with your email and password to continue.'}
        </p>
        {state?.message && !error && (
          <div className="auth-notice">{state.message}</div>
        )}
        {error && (
          <div className="auth-alert" role="alert">
            {error}
          </div>
        )}
        {admin && register ? (
          <div className="auth-notice" style={{ marginTop: '1rem' }}>
            <p style={{ marginBottom: '0.75rem' }}>
              <strong>Administrator provisioning is server-controlled.</strong>{' '}
              Public administrator self-registration is disabled. Ask a system
              administrator to provision your account using{' '}
              <code>backend/scripts/manage_admin.py</code>, then sign in below.
            </p>
            <Link className="button button-primary" to="/admin/login">
              Go to Administrator Sign In
              <ArrowUpRight />
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="auth-form">
            {register && (
              <label>
                Full name
                <input
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={admin ? 'you@campus.edu' : 'you@student.edu'}
              />
            </label>
            <label>
              Password
              <div className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={register ? 'new-password' : 'current-password'}
                  required
                  minLength={register ? 6 : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    register ? 'At least 6 characters' : 'Your password'
                  }
                />
                <button
                  className="icon-button"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>
            {register && (
              <label>
                Confirm password
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                  placeholder="Re-enter your password"
                />
              </label>
            )}
            <button
              type="submit"
              className="button button-primary"
              disabled={Boolean(busy)}
            >
              {busy === 'submit' ? (
                <>
                  <Loader2 className="spin" />
                  Please wait…
                </>
              ) : (
                <>
                  {register ? 'Create account' : 'Sign in'}
                  <ArrowUpRight />
                </>
              )}
            </button>
          </form>
        )}
        <p className="auth-switch">
          {register ? 'Already have an account?' : 'New to ResolveXAI?'}{' '}
          <Link to={`${prefix}/${register ? 'login' : 'register'}`}>
            {register ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
        {(import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO_LOGIN === 'true') && (
          <div className="auth-demo">
            <span>Local development demo</span>
            <button
              disabled={Boolean(busy)}
              onClick={() =>
                void run(async () => {
                  await auth.loginDemo(admin ? 'admin' : 'student');
                  navigate(destination, { replace: true });
                }, 'demo')
              }
            >
              {busy === 'demo'
                ? 'Signing in…'
                : `Sign in as demo ${admin ? 'admin' : 'student'}`}
              <ArrowUpRight />
            </button>
            <p>
              Signs in via the backend using seeded demo credentials
              (requires running <code>python -m backend.seed</code> first).
            </p>
          </div>
        )}
        <Link className="auth-role-link" to={admin ? '/login' : '/admin/login'}>
          {admin
            ? 'Looking for student sign in?'
            : 'Campus administrator? Sign in here'}
          <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}
