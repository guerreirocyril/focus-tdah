// ── Google Analytics 4 event helper ─────────────────────────────────────────
export function trackEvent(name, params = {}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, params);
  }
  _saveLocal(name, params);
}

// ── Local stats (localStorage) ───────────────────────────────────────────────
const STORAGE_KEY = 'focus_sessions';

function _saveLocal(event, params) {
  if (event !== 'focus_session_started' && event !== 'focus_session_completed') return;

  const sessions = _load();
  sessions.push({
    event,
    date: new Date().toISOString().slice(0, 10), // YYYY-MM-DD
    duration: params.duration_minutes ?? 0,
    ts: Date.now(),
  });

  // Keep at most 365 entries
  if (sessions.length > 365) sessions.splice(0, sessions.length - 365);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Storage full — ignore
  }
}

function _load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function _isoWeek(dateStr) {
  const d = new Date(dateStr);
  const day = d.getDay() || 7;
  d.setDate(d.getDate() + 4 - day);
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return `${d.getFullYear()}-W${Math.ceil(((d - yearStart) / 86400000 + 1) / 7)}`;
}

export function getLocalStats() {
  const sessions = _load();
  const today = new Date().toISOString().slice(0, 10);
  const thisWeek = _isoWeek(today);
  const thisMonth = today.slice(0, 7); // YYYY-MM

  const count = (list, filter) =>
    list.filter(s => s.event === filter).length;

  const inPeriod = (s, period) =>
    period === 'day'   ? s.date === today :
    period === 'week'  ? _isoWeek(s.date) === thisWeek :
    period === 'month' ? s.date.startsWith(thisMonth) :
    true;

  const statsFor = period => ({
    started:   sessions.filter(s => s.event === 'focus_session_started'   && inPeriod(s, period)).length,
    completed: sessions.filter(s => s.event === 'focus_session_completed' && inPeriod(s, period)).length,
  });

  return {
    day:   statsFor('day'),
    week:  statsFor('week'),
    month: statsFor('month'),
    total: { started: count(sessions, 'focus_session_started'), completed: count(sessions, 'focus_session_completed') },
  };
}
