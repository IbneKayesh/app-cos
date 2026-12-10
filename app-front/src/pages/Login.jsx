import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import Button from '../components/Button.jsx';

export default function Login() {
  const { login } = useAuth();
  const [memberNo, setMemberNo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(memberNo.trim(), password);
    } catch (loginError) {
      setError(loginError.message);
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-aside">
        <div className="brand brand-light">
          <span className="brand-mark">S</span>
          <span className="brand-text">
            <strong>Samriddhi</strong>
            <small>Co-operative Society</small>
          </span>
        </div>
        <h1>Members, savings and accounting in one place.</h1>
        <p>
          Track memberships, savings and DPS accounts, and keep every taka balanced
          in the ledger.
        </p>
        <ul className="login-points">
          <li>Member and branch management</li>
          <li>Savings and DPS portfolios</li>
          <li>Double-entry journal</li>
        </ul>
      </div>

      <div className="login-panel">
        <form className="login-card" onSubmit={handleSubmit}>
          <h2>Sign in</h2>
          <p className="muted">Use your membership number and password.</p>

          {error && <div className="alert alert-danger">{error}</div>}

          <label className="field">
            <span>Member No</span>
            <input
              className="input"
              value={memberNo}
              onChange={(event) => setMemberNo(event.target.value)}
              placeholder="ADM-0001"
              autoComplete="username"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </label>

          <Button type="submit" disabled={loading} className="btn-block">
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>

          <p className="login-hint">
            Demo: <code>ADM-0001</code> / <code>admin123</code>
          </p>
        </form>
      </div>
    </div>
  );
}
