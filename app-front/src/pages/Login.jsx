import { useState } from 'react';
import { useAuth } from '@/context/AuthContext.jsx';
import Button from '@/components/Button.jsx';
import InputPassword from '@/components/InputPassword.jsx';
import InputText from '@/components/InputText.jsx';
import { IconCheck, IconLock, IconWarning } from '@/icons/index.jsx';

const DEMO = { memberNo: 'ADM-0001', password: 'admin123' };

const POINTS = [
  'Member, savings and DPS accounts in one place',
  'Daily transactions on a balanced ledger',
  'Reports you can trust, branch by branch',
];

export default function Login() {
  const { login } = useAuth();
  const [memberNo, setMemberNo] = useState('jony');
  const [password, setPassword] = useState('jony');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!memberNo.trim() || !password) {
      setError('Enter your member number and password.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await login(memberNo.trim(), password);
    } catch (loginError) {
      setError(loginError.message);
      setLoading(false);
    }
  };

  // Typing after an error clears the message.
  const onChange = (setter) => (event) => {
    setter(event.target.value);
    if (error) setError('');
  };

  const useDemo = () => {
    setMemberNo(DEMO.memberNo);
    setPassword(DEMO.password);
    setError('');
  };

  return (
    <div className="login-page">
      <aside className="login-aside">
        <div className="login-aside-top">
          <div className="brand brand-light">
            <span className="brand-mark">C</span>
            <span className="brand-text">
              <strong>Co-operative Society</strong>
              <small>Management System</small>
            </span>
          </div>
          <span className="login-aside-badge">Society management</span>
        </div>

        <div className="login-aside-main">
          <h1>Every member, every taka, in one clear view.</h1>
          <p>
            Track memberships, savings and DPS accounts, and keep every taka
            balanced in the ledger.
          </p>
          <ul className="login-points">
            {POINTS.map((point) => (
              <li key={point}>
                <span className="login-point-icon">
                  <IconCheck size={13} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <p className="login-foot">© 2026 Co-operative Society</p>
      </aside>

      <main className="login-panel">
        <form className="login-card" onSubmit={handleSubmit} noValidate>
          <div className="login-card-brand">
            <span className="brand-mark">C</span>
            <span className="brand-text">
              <strong>Co-operative Society</strong>
              <small>Management System</small>
            </span>
          </div>

          <div className="login-card-head">
            <span className="login-card-icon">
              <IconLock size={18} />
            </span>
            <div>
              <h2>Sign in</h2>
              <p className="muted">Use your membership number and password.</p>
            </div>
          </div>

          {error && (
            <p className="login-error" role="alert">
              <IconWarning size={15} />
              <span>{error}</span>
            </p>
          )}

          <InputText
            label="Member No"
            value={memberNo}
            onChange={onChange(setMemberNo)}
            placeholder="ADM-0001"
            autoComplete="username"
            autoFocus
            disabled={loading}
            required
          />

          <InputPassword
            label="Password"
            value={password}
            onChange={onChange(setPassword)}
            placeholder="••••••••"
            autoComplete="current-password"
            disabled={loading}
            required
          />

          <Button type="submit" loading={loading} className="btn-block">
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>

          <p className="login-hint">
            <span>Demo account</span>
            <button
              type="button"
              className="login-demo"
              onClick={useDemo}
              disabled={loading}
            >
              ADM-0001 / admin123
            </button>
          </p>
        </form>

        <p className="login-legal">Only society staff can sign in.</p>
      </main>
    </div>
  );
}
