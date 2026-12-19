import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Input } from '../components/common/Input';
import { useAuthStore } from '../store/authStore';

interface RedirectState {
  from?: {
    pathname: string;
    search?: string;
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getRedirectTarget(state: unknown): string {
  if (typeof state !== 'object' || state === null) {
    return '/';
  }
  const candidate = state as RedirectState;
  const pathname = candidate.from?.pathname;
  if (typeof pathname === 'string' && pathname.startsWith('/') && pathname !== '/login') {
    return `${pathname}${candidate.from?.search ?? ''}`;
  }
  return '/';
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthenticating = useAuthStore((state) => state.isAuthenticating);
  const authError = useAuthStore((state) => state.error);
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);
  const clearError = useAuthStore((state) => state.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  });

  const redirectTarget = getRedirectTarget(location.state);

  const trimmedEmail = email.trim();
  const emailError = !trimmedEmail
    ? 'Email address is required.'
    : !EMAIL_PATTERN.test(trimmedEmail)
      ? 'Enter a valid email address.'
      : undefined;
  const passwordError = !password
    ? 'Password is required.'
    : password.length < 6
      ? 'Password must be at least 6 characters.'
      : undefined;

  const isFormValid = !emailError && !passwordError;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ email: true, password: true });

    if (!isFormValid) {
      return;
    }

    try {
      await login({ email: trimmedEmail, password });
      navigate(redirectTarget, { replace: true });
    } catch {
      return;
    }
  };

  const handleLogout = () => {
    logout();
    setPassword('');
    setTouched({ email: false, password: false });
  };

  if (isAuthenticated && user) {
    return (
      <section className="page-container login-page">
        <div className="login-card">
          <header className="login-header">
            <h1>Signed In</h1>
            <p>You are authenticated and can create or edit recipes.</p>
          </header>

          <div className="login-session-summary">
            <div className="login-session-row">
              <span className="login-session-label">User</span>
              <span className="login-session-value">{user.name}</span>
            </div>
            <div className="login-session-row">
              <span className="login-session-label">Email</span>
              <span className="login-session-value">{user.email}</span>
            </div>
            <div className="login-session-row">
              <span className="login-session-label">Role</span>
              <Badge variant={user.role === 'admin' ? 'primary' : 'neutral'}>
                {user.role}
              </Badge>
            </div>
          </div>

          <div className="login-actions">
            <Link to="/recipes/add" className="btn btn-primary">
              + Add Recipe
            </Link>
            <Link to="/" className="btn btn-outline">
              Return to Catalog
            </Link>
            <Button variant="danger" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-container login-page">
      <div className="login-card">
        <header className="login-header">
          <h1>Sign In</h1>
          <p>Sign in with a demo account to add or edit recipes.</p>
        </header>

        {redirectTarget !== '/' && (
          <p className="login-redirect-notice" role="status">
            Sign in required to access <code>{redirectTarget}</code>.
          </p>
        )}

        {authError && (
          <ErrorBanner title="Sign In Failed" message={authError} />
        )}

        <form className="login-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
          <Input
            id="login-email"
            type="email"
            label="Email Address"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (authError) clearError();
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
            error={touched.email ? emailError : undefined}
            autoComplete="email"
            required
            placeholder="admin@recipevault.local"
          />

          <Input
            id="login-password"
            type="password"
            label="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (authError) clearError();
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
            error={touched.password ? passwordError : undefined}
            autoComplete="current-password"
            required
            placeholder="Enter your password"
          />

          <div className="login-submit-row">
            <Button
              type="submit"
              variant="primary"
              disabled={!isFormValid || isAuthenticating}
            >
              {isAuthenticating ? 'Signing In...' : 'Sign In'}
            </Button>
            <Link to="/" className="btn btn-outline">
              Cancel
            </Link>
          </div>
        </form>

        <div className="login-demo-box">
          <h2>Demo Accounts</h2>
          <p>
            Admin: <code>admin@recipevault.local</code> / <code>Password123!</code>
          </p>
          <p>
            Chef: <code>chef@recipevault.local</code> / <code>Password123!</code>
          </p>
        </div>
      </div>
    </section>
  );
}
