import React, { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useDispatch, useSelector } from 'react-redux';
import Brand from '../components/Brand.jsx';
import { request } from '../utils/api.js';
import { setSession } from '../store/slice/authSlice.js';
import './landing.css';

const DEMO_USER = {
  name: 'Demo Student',
  email: 'demo@example.com',
  password: 'DemoUser@123',
};

const SAMPLE_CARDS = [
  {
    name: 'Vitamin D3',
    dosage: '1000 IU · Morning',
    time: '08:30 AM',
    status: 'Taken',
    badgeClass: 'taken',
    adherence: 96,
  },
  {
    name: 'Omega-3 Complex',
    dosage: '1 capsule · After lunch',
    time: '01:30 PM',
    status: 'Due Now',
    badgeClass: 'due',
    adherence: 92,
  },
  {
    name: 'Magnesium Glycinate',
    dosage: '200 mg · Before sleep',
    time: '09:30 PM',
    status: 'Upcoming',
    badgeClass: 'upcoming',
    adherence: 89,
  },
];

export default function LandingPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const session = useSelector((state) => state.auth.session);
  const [busy, setBusy] = useState(false);

  async function handleDemoLaunch() {
    if (session) {
      navigate({ to: '/dashboard' });
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const data = await request('/auth/demo', { method: 'POST' });
      dispatch(setSession(data));
      navigate({ to: '/dashboard' });
    } catch {
      navigate({ to: '/login' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Brand />
          <nav className="landing-links" aria-label="Landing navigation">
            <a href="#preview">Dashboard Preview</a>
            <a href="#workflow">How It Works</a>
            <a href="#cards">Compliance Cards</a>
          </nav>
          <div className="landing-nav-actions">
            {session ? (
              <Link to="/dashboard" className="primary">
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="secondary">
                  Sign in
                </Link>
                <button
                  type="button"
                  className="primary"
                  disabled={busy}
                  onClick={handleDemoLaunch}
                >
                  {busy ? 'Launching…' : 'Try Demo (1-Click)'}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="landing-container">
        <section className="landing-hero">
          <div className="story-eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            SMART MEDICATION REMINDER &amp; TRACKING
          </div>
          <h1>
            Never miss a dose.
            <br />
            <span className="serif-accent">Even on busy days.</span>
          </h1>
          <p className="lead">
            Organize daily schedules, track real-time reminder windows, and
            monitor adherence in one calm, high-contrast workspace built on the
            MERN stack.
          </p>
          <div className="landing-cta-row">
            <button
              type="button"
              className="primary"
              disabled={busy}
              onClick={handleDemoLaunch}
            >
              {session
                ? 'Go to Your Dashboard'
                : busy
                  ? 'Signing in…'
                  : 'Try Demo User (1-Click)'}
            </button>
            <Link to="/register" className="secondary">
              Create Free Account
            </Link>
          </div>

          <div id="preview" className="landing-hero-preview">
            <div className="preview-chrome">
              <div className="chrome-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span className="chrome-pill">LIVE WORKSPACE PREVIEW</span>
            </div>
            <div className="preview-grid">
              <div className="preview-stat">
                <small>01 / Daily Adherence</small>
                <strong>94%</strong>
                <span className="delta">+6% this week</span>
              </div>
              <div className="preview-stat">
                <small>02 / Due Now Window</small>
                <strong>15 min</strong>
                <span className="delta">Real-time local clock</span>
              </div>
              <div className="preview-stat">
                <small>03 / Tracked Entries</small>
                <strong>12 / 13</strong>
                <span className="delta">18:30 · Before Dinner</span>
              </div>
            </div>
          </div>
        </section>

        <section id="workflow" className="landing-section">
          <div className="split-showcase">
            <div>
              <div className="story-eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                01 / CALM DAILY ROUTINES
              </div>
              <h2>
                A clearer way to keep{' '}
                <span className="serif-accent">schedules in sync.</span>
              </h2>
              <p className="muted">
                Every entry is automatically classified against your local clock
                so you immediately see what is due right now versus upcoming.
              </p>

              <div className="feature-stack">
                <div className="feature-item">
                  <div className="feature-icon">⏱</div>
                  <div>
                    <strong>15-Minute Due Window</strong>
                    <p>
                      Automatically transitions entries from Upcoming to Due Now
                      to Missed if left uncompleted.
                    </p>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">✓</div>
                  <div>
                    <strong>One-Tap Completion &amp; History</strong>
                    <p>
                      Mark doses as Taken, filter by Today or All Dates, and
                      edit schedules without losing context.
                    </p>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">🔒</div>
                  <div>
                    <strong>JWT-Protected MongoDB Persistence</strong>
                    <p>
                      Every schedule is scoped to your authenticated user in
                      MongoDB Atlas with full Swagger docs.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="timeline-card">
              <div className="timeline-header">
                <span className="eyebrow" style={{ margin: 0 }}>
                  02 / LIVE REMINDER FLOW
                </span>
                <span className="chrome-pill">AUTO-UPDATES 15S</span>
              </div>
              {SAMPLE_CARDS.map((item) => (
                <div key={item.name} className="timeline-row">
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      {item.time} · {item.dosage}
                    </small>
                  </div>
                  <span className={`status ${item.badgeClass}`}>
                    <i />
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="cards" className="landing-section">
          <div className="cards-header">
            <div className="story-eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              03 / COMPLIANCE &amp; SCHEDULE CARDS
            </div>
            <h2>
              Track consistency{' '}
              <span className="serif-accent">at a glance.</span>
            </h2>
          </div>

          <div className="med-cards-grid">
            {SAMPLE_CARDS.map((card) => (
              <article key={card.name} className="med-card">
                <div className="med-card-top">
                  <div>
                    <h3>{card.name}</h3>
                    <p>{card.dosage}</p>
                  </div>
                  <span className={`status ${card.badgeClass}`}>
                    <i />
                    {card.status}
                  </span>
                </div>
                <div>
                  <div className="compliance-row">
                    <span>Schedule Adherence</span>
                    <strong>{card.adherence}%</strong>
                  </div>
                  <div className="compliance-bar">
                    <span style={{ width: `${card.adherence}%` }} />
                  </div>
                </div>
                <button
                  type="button"
                  className="secondary full"
                  onClick={handleDemoLaunch}
                >
                  Open in Live Dashboard →
                </button>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-grid">
          <div className="landing-footer-col-left">
            <strong className="footer-wordmark">MEDISAFE.</strong>
            <span className="footer-tagline">
              EVERY DOSE. RIGHT ON TIME.
            </span>
          </div>

          <p className="landing-footer-disclaimer">
            Use fictional sample data only. MediSafe is an educational MERN
            stack demonstration built with MongoDB, Express.js, React 19,
            TanStack Router, and Redux Toolkit—not a medical device or clinical
            reminder service. Do not enter real prescriptions or personal health
            information.
          </p>

          <div className="landing-footer-col-right">
            <span className="footer-build-tag">MERN BUILD · 01</span>
            <div className="landing-footer-socials">
              <a
                href="https://github.com/Ankit-cs/medisafe"
                target="_blank"
                rel="noreferrer"
                className="social-pill"
                aria-label="GitHub Profile"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
                <span>GitHub</span>
              </a>

              <a
                href="https://x.com/yourusername"
                target="_blank"
                rel="noreferrer"
                className="social-pill"
                aria-label="X Profile"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span>X</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
