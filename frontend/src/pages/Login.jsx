import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

const DUMMY_EMAIL = 'test@gmail.com';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const storeError = useAuthStore((state) => state.error);
  const signInDummy = useAuthStore((state) => state.signInDummy);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');
  const [email, setEmail] = useState(DUMMY_EMAIL);

  useEffect(() => {
    if (!user) return;
    navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
  }, [location.state, navigate, user]);

  async function handleDummySignIn() {
    try {
      setLocalError('');
      setIsSubmitting(true);

      const trimmed = email.trim();
      if (trimmed.toLowerCase() !== DUMMY_EMAIL) {
        setLocalError(`Use ${DUMMY_EMAIL} to sign in for now.`);
        return;
      }

      signInDummy(DUMMY_EMAIL);
    } catch {
      setLocalError('Sign-in failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page" style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        <div className="card auth-card" style={{ padding: '40px' }}>
          <div className="auth-logo">
            Fit<span className="navbar-dot">·</span>Mon
          </div>

          <div style={{ textAlign: 'center' }}>
            <h2 className="section-title" style={{ fontSize: '1.4rem', marginBottom: '8px' }}>
              Welcome to FitMon
            </h2>
            <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
              Use the demo account to sign in.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="text-secondary" style={{ fontSize: '0.85rem' }} htmlFor="demo-email">
                Email
              </label>
              <input
                id="demo-email"
                className="input-field"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={DUMMY_EMAIL}
                autoComplete="email"
              />
              <p className="text-secondary" style={{ fontSize: '0.8rem' }}>
                Demo login: {DUMMY_EMAIL}
              </p>
            </div>

            <button
              type="button"
              onClick={handleDummySignIn}
              disabled={isSubmitting}
              className="btn-primary button-block"
              style={{ padding: '14px 28px', fontSize: '0.95rem' }}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>

            {(localError || storeError) && (
              <div className="camera-error camera-error-inline" style={{ marginTop: '4px' }}>
                <AlertTriangle className="icon-md" style={{ flexShrink: 0 }} />
                <p style={{ fontSize: '0.85rem' }}>{localError || storeError}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
