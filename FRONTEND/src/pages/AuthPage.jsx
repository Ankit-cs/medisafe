import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import Brand from '../components/Brand.jsx';
import Field from '../components/Field.jsx';
import { validateAuth } from '../utils/validation.js';
import { request } from '../utils/api.js';

const DEMO_USER = {
  name: 'Demo Student',
  email: 'demo@example.com',
  password: 'DemoUser@123',
};

export default function AuthPage({ register = false, onSuccess, notice }) {
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  const change = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((v) => ({ ...v, [e.target.name]: undefined }));
    setMessage('');
  };

  async function submit(e) {
    e.preventDefault();
    const found = validateAuth(values, register);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setMessage('');
    try {
      onSuccess(
        await request('/auth/' + (register ? 'register' : 'login'), {
          method: 'POST',
          body: register
            ? values
            : { email: values.email, password: values.password },
        })
      );
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoLogin() {
    if (busy) return;
    setBusy(true);
    setMessage('');
    setErrors({});
    setValues({
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      password: DEMO_USER.password,
    });
    try {
      const data = await request('/auth/demo', { method: 'POST' });
      onSuccess(data);
    } catch (err) {
      setMessage(err.message || 'Demo login failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-story">
        <Brand />
        <div className="story-body">
          <div className="story-eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            YOUR DAILY SCHEDULE. ZERO MISSED DOSES.
          </div>
          <h1>
            Every dose.
            <br />
            <span className="serif-accent">Right on time.</span>
          </h1>
          <p>
            A simple space to organize fictional medicine schedules and practice
            managing daily reminders.
          </p>
          <div className="story-checks" aria-hidden="true">
            <span>✓ Real-time status</span>
            <span>✓ Schedule tracking</span>
            <span>✓ Sample workspace</span>
          </div>
          <div className="story-preview" aria-hidden="true">
            <div className="story-preview-top">
              <span>Daily reminder</span>
              <span className="status due">
                <i />
                Due Now
              </span>
            </div>
            <strong>Sample medicine</strong>
            <span>10:00 AM · 1 demo unit</span>
            <div className="preview-progress">
              <span />
            </div>
          </div>
        </div>
        <p className="story-disclaimer">
          Educational demo only. Do not enter real health or personal
          information.
        </p>
      </section>
      <section className="auth-main">
        <div className="auth-card">
          <div className="mobile-brand">
            <Brand />
          </div>
          <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
          <p className="muted">
            {register
              ? 'Start with fictional sample information.'
              : 'Sign in to your medicine reminder workspace.'}
          </p>
          {notice && (
            <div className="notice" role="status">
              {notice}
            </div>
          )}
          {message && (
            <div className="error-box" role="alert">
              {message}
            </div>
          )}
          <form onSubmit={submit} noValidate>
            {register && (
              <Field name="name" label="Name" error={errors.name}>
                <input
                  autoComplete="name"
                  value={values.name}
                  onChange={change}
                  placeholder="Demo Student"
                  maxLength={80}
                  required
                />
              </Field>
            )}
            <Field name="email" label="Email address" error={errors.email}>
              <input
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={change}
                placeholder="demo@example.com"
                required
              />
            </Field>
            <Field name="password" label="Password" error={errors.password}>
              <input
                type={show ? 'text' : 'password'}
                autoComplete={register ? 'new-password' : 'current-password'}
                value={values.password}
                onChange={change}
                placeholder="Enter your password"
                required
              />
            </Field>
            <label className="check">
              <input
                type="checkbox"
                checked={show}
                onChange={(e) => setShow(e.target.checked)}
              />{' '}
              Show password
            </label>
            <button className="primary full" disabled={busy}>
              {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
            </button>
            {!register && (
              <button
                type="button"
                className="secondary full"
                style={{ marginTop: 10 }}
                disabled={busy}
                onClick={handleDemoLogin}
              >
                {busy ? 'Signing in…' : 'Try Demo User (1-Click Sign In)'}
              </button>
            )}
          </form>
          <p className="auth-switch">
            {register ? 'Already registered?' : 'New to MediSafe?'}{' '}
            <Link to={register ? '/login' : '/register'}>
              {register ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
          <p className="auth-footer">Private workspace • Sample data only</p>
        </div>
      </section>
    </main>
  );
}
