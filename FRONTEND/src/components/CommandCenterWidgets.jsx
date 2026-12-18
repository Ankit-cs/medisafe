import React, { useState } from 'react';
import StatusBadge from './StatusBadge.jsx';
import { localDate, reminderLabel } from '../utils/reminders.js';

function dateKeyStr(d) {
  return localDate(d);
}

const TIME_SLOTS = [
  { label: '06:00 – 11:59', name: 'Morning', start: 6, end: 11 },
  { label: '12:00 – 16:59', name: 'Afternoon', start: 12, end: 16 },
  { label: '17:00 – 20:59', name: 'Evening', start: 17, end: 20 },
  { label: '21:00 – 05:59', name: 'Night', start: 21, end: 29 },
];

export function computeAnalytics(allItems, now) {
  const byDay = new Map();
  const byMedicine = new Map();
  const slotCounts = TIME_SLOTS.map((s) => ({
    ...s,
    total: 0,
    taken: 0,
    missed: 0,
    pending: 0,
  }));

  for (const m of allItems) {
    const key = String(m.date || '').slice(0, 10);
    const lbl = reminderLabel(m, now);

    if (key) {
      if (!byDay.has(key)) byDay.set(key, { total: 0, taken: 0, missed: 0 });
      const entry = byDay.get(key);
      entry.total += 1;
      if (lbl === 'Taken') entry.taken += 1;
      if (lbl === 'Missed') entry.missed += 1;
    }

    const medName = m.medicineName || 'Unknown';
    if (!byMedicine.has(medName)) byMedicine.set(medName, { total: 0, taken: 0 });
    const medStat = byMedicine.get(medName);
    medStat.total += 1;
    if (lbl === 'Taken') medStat.taken += 1;

    const hour = parseInt(String(m.time || '00:00').split(':')[0], 10) || 0;
    const normHour = hour < 6 ? hour + 24 : hour;
    const slot = slotCounts.find((s) => normHour >= s.start && normHour <= s.end);
    if (slot) {
      slot.total += 1;
      if (lbl === 'Taken') slot.taken += 1;
      else if (lbl === 'Missed') slot.missed += 1;
      else slot.pending += 1;
    }
  }

  const weekly = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = dateKeyStr(d);
    const stats = byDay.get(key) || { total: 0, taken: 0, missed: 0 };
    const pct = stats.total ? Math.round((stats.taken * 100) / stats.total) : 0;
    weekly.push({
      key,
      shortDay: d.toLocaleDateString(undefined, { weekday: 'short' }),
      total: stats.total,
      taken: stats.taken,
      pct,
    });
  }

  // 35-day (5x7) Even-OS style matrix heatmap
  const heatmap = [];
  for (let i = 34; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = dateKeyStr(d);
    const stats = byDay.get(key) || { total: 0, taken: 0, missed: 0 };
    const pct = stats.total ? Math.round((stats.taken * 100) / stats.total) : null;
    heatmap.push({
      key,
      dayNum: d.getDate(),
      total: stats.total,
      taken: stats.taken,
      missed: stats.missed,
      pct,
    });
  }

  const topMedicines = [...byMedicine.entries()]
    .map(([name, s]) => ({
      name,
      total: s.total,
      taken: s.taken,
      pct: s.total ? Math.round((s.taken * 100) / s.total) : 0,
    }))
    .sort((a, b) => b.total - a.total || b.pct - a.pct)
    .slice(0, 5);

  return { weekly, heatmap, slotCounts, topMedicines };
}

export function detectConflicts(labeledItems) {
  const slots = new Map();
  for (const m of labeledItems) {
    const slotKey = `${String(m.date || '').slice(0, 10)}|${m.time}`;
    if (!slots.has(slotKey)) slots.set(slotKey, []);
    slots.get(slotKey).push(m._id);
  }
  const conflictIds = new Set();
  for (const ids of slots.values()) {
    if (ids.length > 1) {
      ids.forEach((id) => conflictIds.add(id));
    }
  }
  return conflictIds;
}

export function buildActivityFeed(allItems, now) {
  const events = [];
  for (const m of allItems) {
    const lbl = reminderLabel(m, now);
    const stamp =
      m.updatedAt ||
      m.createdAt ||
      `${String(m.date).slice(0, 10)}T${m.time}:00`;
    events.push({
      id: m._id,
      medicineName: m.medicineName,
      dosage: m.dosage,
      notes: m.notes,
      title:
        lbl === 'Taken'
          ? `Marked ${m.medicineName} as Taken`
          : lbl === 'Missed'
            ? `Missed reminder window for ${m.medicineName}`
            : lbl === 'Due Now'
              ? `${m.medicineName} is currently Due Now`
              : `Scheduled ${m.medicineName}`,
      dateStr: String(m.date).slice(0, 10),
      timeStr: m.time,
      status: lbl,
      timeMs: new Date(stamp).getTime() || 0,
    });
  }
  return events.sort((a, b) => b.timeMs - a.timeMs).slice(0, 15);
}

export function AnalyticsSection({ weekly, heatmap, slotCounts, topMedicines }) {
  const [selectedCell, setSelectedCell] = useState(
    () => heatmap[heatmap.length - 1]
  );

  // Build SVG sparkline points from 7-day weekly %
  const svgW = 260;
  const svgH = 74;
  const points = weekly
    .map((d, idx) => {
      const x = Math.round((idx / Math.max(weekly.length - 1, 1)) * (svgW - 16) + 8);
      const y = Math.round(svgH - 10 - ((d.pct || 0) / 100) * (svgH - 20));
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="even-cockpit">
      {/* Left: 5x7 Matrix Heatmap */}
      <section className="panel saas-widget">
        <div className="widget-head">
          <div>
            <span className="eyebrow">01 / COMPLETION MATRIX</span>
            <h2>35-Day Heatmap</h2>
          </div>
          {selectedCell && (
            <span className="chrome-pill">
              {selectedCell.key.slice(5)} ·{' '}
              {selectedCell.pct === null ? '0/0' : `${selectedCell.pct}%`}
            </span>
          )}
        </div>

        <div className="matrix-weekdays" aria-hidden="true">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>

        <div className="matrix-grid">
          {heatmap.map((cell) => {
            const level =
              cell.pct === null
                ? 'empty'
                : cell.pct === 100
                  ? 'max'
                  : cell.pct >= 60
                    ? 'high'
                    : cell.pct >= 25
                      ? 'mid'
                      : 'low';
            const isSel = selectedCell?.key === cell.key;
            return (
              <button
                type="button"
                key={cell.key}
                onClick={() => setSelectedCell(cell)}
                className={`matrix-cell heat-${level}${isSel ? ' matrix-selected' : ''}`}
                title={`${cell.key}: ${cell.taken}/${cell.total} taken`}
              >
                {cell.dayNum}
              </button>
            );
          })}
        </div>

        <div className="heatmap-legend">
          <span>Empty</span>
          <i className="matrix-cell heat-empty" />
          <i className="matrix-cell heat-low" />
          <i className="matrix-cell heat-mid" />
          <i className="matrix-cell heat-high" />
          <i className="matrix-cell heat-max" />
          <span>100%</span>
        </div>
      </section>

      {/* Center: Time-of-Day Slot Breakdown */}
      <section className="panel saas-widget">
        <div className="widget-head">
          <div>
            <span className="eyebrow">02 / TIME-WINDOW BREAKDOWN</span>
            <h2>Schedule Density</h2>
          </div>
          <span className="widget-note">By Window</span>
        </div>

        <div className="slot-list">
          {slotCounts.map((slot) => {
            const takenPct = slot.total ? (slot.taken * 100) / slot.total : 0;
            const missedPct = slot.total ? (slot.missed * 100) / slot.total : 0;
            return (
              <div key={slot.name} className="slot-row">
                <div className="slot-meta">
                  <strong>{slot.name}</strong>
                  <small>{slot.label}</small>
                </div>
                <div className="slot-bar-track" title={`${slot.taken} taken / ${slot.missed} missed / ${slot.total} total`}>
                  <div className="slot-seg-taken" style={{ width: `${takenPct}%` }} />
                  <div className="slot-seg-missed" style={{ width: `${missedPct}%` }} />
                </div>
                <span className="slot-total">{slot.total}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Right: 7-Day Trend Sparkline + Frequency Ranking */}
      <section className="panel saas-widget">
        <div className="widget-head">
          <div>
            <span className="eyebrow">03 / TREND &amp; FREQUENCY</span>
            <h2>7-Day Recorded Trend</h2>
          </div>
          <span className="widget-note">Sparkline</span>
        </div>

        <div className="sparkline-box">
          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="sparkline-svg" aria-label="7-day trend line">
            <polyline
              fill="none"
              stroke="#b8f467"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
          </svg>
          <div className="sparkline-days">
            {weekly.map((w) => (
              <span key={w.key}>{w.shortDay}</span>
            ))}
          </div>
        </div>

        <div className="freq-list">
          <div className="freq-title">TOP SCHEDULED MEDICINES</div>
          {topMedicines.length === 0 ? (
            <small className="muted">No medicines recorded yet.</small>
          ) : (
            topMedicines.map((med, i) => (
              <div key={med.name} className="freq-row">
                <span className="freq-rank">{i + 1}.</span>
                <span className="freq-name">{med.name}</span>
                <span className="freq-count">{med.total}x</span>
                <span className="freq-pct">{med.pct}%</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export function ActivityTimeline({ events }) {
  const [category, setCategory] = useState('All');
  const categories = ['All', 'Taken', 'Due Now', 'Missed', 'Upcoming'];
  const counts = categories.reduce((acc, c) => {
    acc[c] = c === 'All' ? events.length : events.filter((e) => e.status === c).length;
    return acc;
  }, {});

  const filtered =
    category === 'All' ? events : events.filter((e) => e.status === category);

  return (
    <section className="panel dash-activity-shell">
      <aside className="dash-activity-rail">
        <div className="eyebrow">ACTIVITY FILTERS</div>
        <div className="rail-list">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rail-btn${category === cat ? ' rail-active' : ''}`}
            >
              <span>{cat}</span>
              <span className="rail-count">{counts[cat]}</span>
            </button>
          ))}
        </div>
      </aside>

      <div className="dash-activity-main">
        <div className="widget-head">
          <div>
            <span className="eyebrow">04 / CHRONOLOGICAL FEED</span>
            <h2>Schedule Activity Timeline</h2>
          </div>
          <span className="widget-note">{filtered.length} events</span>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">No events in this category yet.</div>
        ) : (
          <ul className="dash-timeline">
            {filtered.map((ev) => (
              <li key={ev.id} className="dash-timeline-item">
                <span className="dash-time">{ev.timeStr}</span>
                <span className="dash-node" aria-hidden="true" />
                <div className="dash-event-card">
                  <div className="dash-event-top">
                    <strong>{ev.title}</strong>
                    <StatusBadge status={ev.status} />
                  </div>
                  <p>
                    {ev.dosage} · {ev.dateStr}
                    {ev.notes ? ` — "${ev.notes}"` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
