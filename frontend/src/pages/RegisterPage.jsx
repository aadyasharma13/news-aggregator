import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const emailValid = /\S+@\S+\.\S+/.test(email);
  const passwordValid = password.length >= 8;
  const passwordsMatch = password === confirm && confirm.length > 0;
  const valid = emailValid && passwordValid && passwordsMatch;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match'); return; }
    setError('');
    setPending(true);
    try {
      await register(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create account');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="auth-page">
      <form onSubmit={handleSubmit} className="auth-card" noValidate>
        <div className="auth-header">
          <h2>Create an account</h2>
          <p>Get personalized news tailored to your interests</p>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="auth-divider" />

        <div className="form-group">
          <label className="form-label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className="form-input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="form-input"
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
          />
          {password.length > 0 && !passwordValid && (
            <span className="field-error">Must be at least 8 characters</span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="confirm">Confirm password</label>
          <input
            id="confirm"
            type="password"
            className="form-input"
            placeholder="Repeat your password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
          />
          {confirm.length > 0 && !passwordsMatch && (
            <span className="field-error">Passwords do not match</span>
          )}
        </div>

        <button type="submit" className="btn-primary" disabled={!valid || pending}>
          {pending && <span className="btn-spinner" />}
          {pending ? 'Creating account...' : 'Create account'}
        </button>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
