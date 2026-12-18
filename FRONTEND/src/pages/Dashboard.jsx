import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearch } from '@tanstack/react-router';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  ActivityTimeline,
  AnalyticsSection,
  buildActivityFeed,
  computeAnalytics,
  detectConflicts,
} from '../components/CommandCenterWidgets.jsx';
import { request } from '../utils/api.js';
import {
  localDate, localTime, displayDate, displayTime, reminderLabel,
  sortMedicines, DUE_WINDOW_MINUTES, dashboardSchedule
} from '../utils/reminders.js';
import './dashboard.css';

const STATUS_DETAILS = [
  ['Upcoming', 'Scheduled for later', 'upcoming'],
  ['Due Now', 'Within reminder window', 'due'],
  ['Missed', 'Past reminder window', 'missed'],
  ['Taken', 'Marked as complete', 'taken']
];

function ScheduleSummary({ counts, total, ready, completion, range }) {
  const taken = counts.Taken || 0;
  return (
    <section className="dashboard-overview" aria-label="Schedule completion summary">
      <div className="overview-copy">
        <span className="overview-range">{range}</span>
        <h2>Schedule completion</h2>
        <p>{ready
          ? total ? <><strong>{taken} of {total}</strong> entries marked as Taken</> : 'No entries in this schedule yet.'
          : 'Schedule data is not available yet.'}</p>
        <div className="overview-numbers">
          <div><strong>{ready ? total : '—'}</strong><span>Total entries</span></div>
          <div><strong>{ready ? taken : '—'}</strong><span>Completed</span></div>
          <div><strong>{ready ? total - taken : '—'}</strong><span>Remaining</span></div>
        </div>
      </div>
      <div className="overview-progress">
        <div
          className="completion-ring"
          style={{ '--progress': (ready ? completion : 0) + '%' }}
          role="progressbar"
          aria-label="Schedule completion"
          aria-valuenow={ready ? completion : undefined}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="completion-center">
            <strong>{ready ? completion + '%' : '—'}</strong>
            <span>Completed</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Dashboard({ token, user }) {
  const location = useLocation();
  const routeSearch = useSearch({ strict: false });
  const initialScheduleDate = routeSearch?.scheduleDate || location.state?.scheduleDate;
  const initialNotice = routeSearch?.notice || location.state?.notice || '';
  const [now, setNow] = useState(() => new Date());
  // Open the date just saved by MedicineForm, including past/future dates.
  const [day, setDay] = useState(() => dashboardSchedule(initialScheduleDate).day);
  const [mode, setMode] = useState(() => dashboardSchedule(initialScheduleDate).mode);
  const [items, setItems] = useState([]);
  const [allItems, setAllItems] = useState([]);
  const [viewTab, setViewTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(initialNotice);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState('');
  const [confirm, setConfirm] = useState(null);

  // Keep the local reminder clock current while the dashboard is open.
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  const today = localDate(now);
  const selected = mode === 'all' ? '' : mode === 'today' ? today : day;
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setItems([]);
    (async () => {
      try {
        const result = await request('/medicines' + (selected ? '?date=' + encodeURIComponent(selected) : ''), {
          token, signal: controller.signal
        });
        if (!Array.isArray(result)) throw new Error('Invalid medicine list received from the server.');
        if (!controller.signal.aborted) setItems(result);
        const full = selected
          ? await request('/medicines', { token, signal: controller.signal })
          : result;
        if (!controller.signal.aborted && Array.isArray(full)) setAllItems(full);
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [token, selected, refresh, location.href]);

  // Derive summary metrics from the selected schedule, not only filtered rows.
  const labeled = useMemo(
    () => sortMedicines(items).map(m => ({ ...m, label: reminderLabel(m, now) })),
    [items, now]
  );
  const counts = labeled.reduce((a, m) => ({ ...a, [m.label]: (a[m.label] || 0) + 1 }), {});
  const visible = labeled.filter(m =>
    (filter === 'All' || m.label === filter) &&
    [m.medicineName, m.dosage, m.notes].some(s => String(s ?? '').toLowerCase().includes(search.trim().toLowerCase()))
  );
  const completion = labeled.length ? Math.round((counts.Taken || 0) * 100 / labeled.length) : 0;
  const conflictIds = useMemo(() => detectConflicts(labeled), [labeled]);
  const analytics = useMemo(() => computeAnalytics(allItems, now), [allItems, now]);
  const activityEvents = useMemo(() => buildActivityFeed(allItems, now), [allItems, now]);
  const ready = !loading && (!error || items.length > 0);
  const range = mode === 'today' ? 'Today' : mode === 'all' ? 'All dates' : displayDate(day);

  async function action(id, kind) {
    setBusy(id);
    setError('');
    setNotice('');
    try {
      if (kind === 'delete') {
        await request('/medicines/' + id, { method: 'DELETE', token });
        setItems(v => v.filter(m => m._id !== id));
        setNotice('Medicine deleted.');
      } else {
        const updated = await request('/medicines/' + id + '/taken', { method: 'PATCH', token });
        setItems(v => v.map(m => m._id === id ? updated : m));
        setNotice('Medicine marked as Taken.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
      setConfirm(null);
    }
  }

  return (
    <div className="professional-dashboard">
      <header className="dashboard-heading">
        <div>
          <div className="dashboard-date">{displayDate(today)}</div>
          <h1>Medicine dashboard</h1>
          <p className="muted">Welcome, {user.name.split(' ')[0]}.</p>
        </div>
        <Link to="/medicines/new" className="primary dashboard-add">＋ Add medicine</Link>
      </header>

      <div className="schedule-tools dashboard-tools">
        <div className="segments" aria-label="Schedule range">
          {[['today', 'Today'], ['date', 'Choose date'], ['all', 'All dates']].map(([value, label]) =>
            <button key={value} className={mode === value ? 'selected' : ''} aria-pressed={mode === value}
              onClick={() => { setMode(value); setFilter('All'); }}>{label}</button>
          )}
        </div>
        <div className="segments" aria-label="Command center view">
          {[['overview', 'Overview'], ['analytics', 'Analytics & Heatmap'], ['activity', 'Activity']].map(([v, lbl]) => (
            <button key={v} className={viewTab === v ? 'selected' : ''} onClick={() => setViewTab(v)}>{lbl}</button>
          ))}
        </div>
        {mode === 'date' &&
          <input className="date-filter" aria-label="Select schedule date" type="date" value={day}
            onChange={e => { if (e.target.value) setDay(e.target.value); }} />}
        <div className="clock"><span className="live-dot" />{displayTime(localTime(now))} · Local time</div>
      </div>

      <ScheduleSummary counts={counts} total={labeled.length} ready={ready} completion={completion} range={range} />

      <section className="dashboard-metrics" aria-label="Reminder status summary">
        {STATUS_DETAILS.map(([label, description, tone]) => (
          <button type="button" key={label} aria-pressed={filter === label}
            aria-label={'Filter medicines: ' + label}
            className={'metric-card metric-' + tone + (filter === label ? ' metric-selected' : '')}
            onClick={() => setFilter(current => current === label ? 'All' : label)}>
            <div className="metric-heading"><StatusBadge status={label} /><span className="metric-filter" aria-hidden="true">↗</span></div>
            <strong>{ready ? counts[label] || 0 : '—'}</strong>
            <small>{description}</small>
          </button>
        ))}
      </section>

      {!loading && !error && counts['Due Now'] > 0 &&
        <div className="due-banner dashboard-due" role="status">
          <span className="banner-icon" aria-hidden="true">!</span>
          <div><strong>{counts['Due Now']} medicine{counts['Due Now'] !== 1 ? 's' : ''} due now</strong>
            <div>Review the sample reminders currently in the reminder window.</div>
          </div>
          <button className="link-button" onClick={() => setFilter('Due Now')}>View due</button>
        </div>}

      {notice && <div className="notice" role="status">{notice}
        <button className="link-button" onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}
      {error && <div className="error-box" role="alert">{error}
        <button className="link-button" onClick={() => setRefresh(v => v + 1)}>Retry</button></div>}

      {!loading && !error && conflictIds.size > 0 && (
        <div className="conflict-banner" role="status">
          <span className="banner-icon" aria-hidden="true">⚡</span>
          <div>
            <strong>Schedule conflict detected</strong>
            <div>{conflictIds.size} entries share the exact same date and time slot.</div>
          </div>
        </div>
      )}

      {viewTab === 'analytics' ? (
        <AnalyticsSection
          weekly={analytics.weekly}
          heatmap={analytics.heatmap}
          slotCounts={analytics.slotCounts}
          topMedicines={analytics.topMedicines}
        />
      ) : viewTab === 'activity' ? (
        <ActivityTimeline events={activityEvents} />
      ) : null}

      <section className="panel schedule-panel">
        <div className="panel-header">
          <div>
            <h2>{mode === 'all' ? 'All medicines' : mode === 'today' ? "Today's medicines" : displayDate(day)}</h2>
            <p className="muted">{loading ? 'Loading schedule…' : visible.length + ' of ' + labeled.length + ' entries'}</p>
          </div>
          <div className="filters">
            <input type="search" aria-label="Search medicines" placeholder="Search medicines" value={search}
              onChange={e => setSearch(e.target.value)} />
            <select aria-label="Filter by reminder" value={filter} onChange={e => setFilter(e.target.value)}>
              {['All', 'Upcoming', 'Due Now', 'Missed', 'Taken'].map(s => <option key={s}>{s}</option>)}
            </select>
            <button type="button" className="small-button" disabled={loading || !!busy}
              onClick={() => setRefresh(v => v + 1)}>Refresh</button>
          </div>
        </div>

        {loading ? <div className="empty" role="status">Loading your schedule…</div>
          : visible.length === 0 ?
            <div className="empty">
              <strong>{error ? 'Schedule unavailable' : items.length ? 'No matching medicines' : 'No medicines scheduled'}</strong>
              <p>{items.length ? 'Try changing your search or filter.' : error ? 'Retry loading your schedule.' : 'Add a fictional entry to get started.'}</p>
              {!error && (items.length
                ? <button className="secondary" onClick={() => { setFilter('All'); setSearch(''); }}>Clear filters</button>
                : <Link className="secondary" to="/medicines/new">Add medicine</Link>)}
            </div>
            : <div className="table-scroll">
              <table>
                <thead><tr><th scope="col">Time</th><th scope="col">Medicine / dosage</th><th scope="col">Reminder</th><th scope="col">Actions</th></tr></thead>
                <tbody>
                  {visible.map(m => (
                    <tr key={m._id}>
                      <td><strong className="schedule-time">{displayTime(m.time)}</strong>{mode === 'all' && <small>{m.date}</small>}</td>
                      <td>
                        <div className="medicine-name">
                          {m.medicineName}
                          {conflictIds.has(m._id) && <span className="conflict-tag">Conflict</span>}
                        </div>
                        <small>{m.dosage}{m.notes ? ' · ' + m.notes : ''}</small>
                      </td>
                      <td><StatusBadge status={m.label} /></td>
                      <td><div className="actions">
                        {m.status !== 'Taken' && <button className="small-button take" disabled={!!busy} onClick={() => action(m._id, 'taken')}>{busy === m._id && !confirm ? 'Saving…' : 'Mark taken'}</button>}
                        <Link className="small-button" to={'/medicines/' + m._id + '/edit'}>Edit</Link>
                        <button className="small-button danger" disabled={!!busy} onClick={() => setConfirm(m)}>Delete</button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>}
        <div className="panel-footer">Due Now = scheduled time reached, within {DUE_WINDOW_MINUTES} minutes. Completion statistics reflect user-recorded activity, not verified medication adherence.</div>
      </section>

      {confirm && <div className="modal-backdrop" onClick={() => !busy && setConfirm(null)}>
        <section role="dialog" aria-modal="true" aria-labelledby="delete-title" className="modal" onClick={e => e.stopPropagation()}>
          <h2 id="delete-title">Delete {confirm.medicineName}?</h2>
          <p className="muted">This removes the selected sample schedule permanently.</p>
          <div className="modal-actions">
            <button className="secondary" disabled={!!busy} onClick={() => setConfirm(null)}>Cancel</button>
            <button className="danger-button" disabled={!!busy} onClick={() => action(confirm._id, 'delete')}>{busy ? 'Deleting…' : 'Delete medicine'}</button>
          </div>
        </section>
      </div>}
    </div>
  );
}
