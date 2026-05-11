import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabase';

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace('/dashboard');
      else setChecking(false);
    });
  }, []);

  const handleAuth = async (e) => {
    e?.preventDefault();
    setError('');
    setSuccess('');
    if (!email || !password) {
      setError('Email aur password dono chahiye');
      return;
    }
    if (mode === 'register' && password !== confirm) {
      setError('Dono passwords match nahi karte');
      return;
    }
    if (password.length < 6) {
      setError('Password min 6 characters ka ho');
      return;
    }

    setLoading(true);
    if (mode === 'register') {
      const { error } = await supabase.auth.signUp({ email, password });
      setLoading(false);
      if (error) setError(error.message);
      else {
        setSuccess('Account ban gaya! Ab login karo.');
        setMode('login');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      setLoading(false);
      if (error) setError('Email ya password galat hai');
      else router.push('/dashboard');
    }
  };

  if (checking)
    return (
      <div className="splash">
        <div className="spinner"></div>
      </div>
    );

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand">
          <div className="brand-icon">📋</div>
          <h1>WorkDesk</h1>
          <p>Apna kaam ek jagah track karo</p>
        </div>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
              setSuccess('');
            }}
          >
            Login
          </button>
          <button
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
              setSuccess('');
            }}
          >
            Register
          </button>
        </div>

        {error && <div className="msg-err">⚠ {error}</div>}
        {success && <div className="msg-ok">✓ {success}</div>}

        <form onSubmit={handleAuth}>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="apna@email.com"
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
            />
          </div>
          {mode === 'register' && (
            <div className="field">
              <label>Password confirm karo</label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Dobara password likho"
                autoComplete="new-password"
              />
            </div>
          )}
          <button type="submit" className="btn-main" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Login karo'
                : 'Account banao'}
          </button>
        </form>

        <p className="auth-hint">
          {mode === 'login' ? (
            <>
              Pehli baar?{' '}
              <span
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccess('');
                }}
              >
                Register karo
              </span>
            </>
          ) : (
            <>
              Already account hai?{' '}
              <span
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccess('');
                }}
              >
                Login karo
              </span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
