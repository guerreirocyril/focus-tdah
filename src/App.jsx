import { useState } from 'react';
import { useTimer } from './hooks/useTimer.js';
import { CircularTimer } from './components/CircularTimer.jsx';
import { Celebration }   from './components/Celebration.jsx';
import { StatsPanel }    from './components/StatsPanel.jsx';

// ── Duration presets ────────────────────────────────────────────────────────
const DURATIONS = [
  { label: '5 min',  value: 5  },
  { label: '15 min', value: 15 },
  { label: '25 min', value: 25 },
  { label: '45 min', value: 45 },
  { label: '✎ Perso', value: 'custom' },
];

// ── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [showStats, setShowStats] = useState(false);

  const {
    phase,
    timeLeft, totalTime,
    task,            setTask,
    selectedDuration, setSelectedDuration,
    customDuration,   setCustomDuration,
    sessionCount,
    startWork,
    pause, resume, stop,
    skipBreak, skipCelebration,
  } = useTimer();

  const canStart = task.trim().length > 0;

  // ── Celebration ────────────────────────────────────────────────────────────
  if (phase === 'celebration') {
    return <Celebration task={task} onSkip={skipCelebration} />;
  }

  // ── Active timer (running / paused / break) ────────────────────────────────
  if (phase !== 'idle') {
    const isBreak  = phase === 'break';
    const isPaused = phase === 'paused';

    return (
      <div className="app">
        {/* Top-left: stop button */}
        <button className="back-btn" onClick={stop} aria-label="Arrêter le timer">
          ← Arrêter
        </button>

        <div className="timer-screen">
          {/* Task pill or break header */}
          {isBreak ? (
            <div className="break-header">
              <h2 className="break-title">Pause méritée !</h2>
              <p className="break-sub">Lève-toi, respire, hydrate-toi ✨</p>
            </div>
          ) : (
            <div className="task-pill-row">
              <span className="task-pill" title={task}>{task}</span>
            </div>
          )}

          {/* Ring timer */}
          <div className={`timer-ring-wrap${phase === 'running' ? ' running' : ''}`}>
            <CircularTimer
              timeLeft={timeLeft}
              totalTime={totalTime}
              phase={phase}
            />
          </div>

          {/* Controls */}
          <div className="controls-row">
            {isBreak ? (
              <button className="btn-break-main" onClick={skipBreak}>
                Passer la pause →
              </button>
            ) : (
              <>
                <button
                  className="btn-main"
                  onClick={isPaused ? resume : pause}
                  aria-label={isPaused ? 'Reprendre' : 'Mettre en pause'}
                >
                  {isPaused ? '▶ Reprendre' : '⏸ Pause'}
                </button>
                <button className="btn-ghost" onClick={stop}>
                  Arrêter
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Idle ───────────────────────────────────────────────────────────────────
  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <span className="logo">
          <span className="logo-icon">🧠</span> Focus
        </span>
        <div className="header-right">
          {sessionCount > 0 && (
            <span className="session-badge">
              {sessionCount} session{sessionCount > 1 ? 's' : ''}
            </span>
          )}
          <button
            className="stats-btn"
            onClick={() => setShowStats(true)}
            aria-label="Voir les statistiques"
            title="Statistiques"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4"  />
              <line x1="6"  y1="20" x2="6"  y2="14" />
            </svg>
          </button>
        </div>
      </header>

      {showStats && <StatsPanel onClose={() => setShowStats(false)} />}

      <main className="idle-screen">
        {/* ── Task input ── */}
        <section className="task-section">
          <label className="field-label" htmlFor="task-input">
            Quelle est ta tâche ?
          </label>
          <input
            id="task-input"
            className="task-input"
            type="text"
            value={task}
            onChange={e => setTask(e.target.value)}
            placeholder="Écris une seule tâche…"
            maxLength={100}
            autoFocus
            onKeyDown={e => {
              if (e.key === 'Enter' && canStart) startWork();
            }}
            aria-label="Tâche à accomplir"
          />
        </section>

        {/* ── Duration selector ── */}
        <section className="duration-section">
          <p className="field-label" id="duration-label">Durée</p>
          <div
            className="duration-buttons"
            role="group"
            aria-labelledby="duration-label"
          >
            {DURATIONS.map(d => (
              <button
                key={d.value}
                className={`duration-btn${selectedDuration === d.value ? ' active' : ''}`}
                onClick={() => setSelectedDuration(d.value)}
                aria-pressed={selectedDuration === d.value}
              >
                {d.label}
              </button>
            ))}
          </div>

          {selectedDuration === 'custom' && (
            <div className="custom-duration-row">
              <input
                className="custom-input"
                type="number"
                value={customDuration}
                onChange={e => setCustomDuration(e.target.value)}
                placeholder="25"
                min="1"
                max="180"
                autoFocus
                aria-label="Durée en minutes"
              />
              <span className="custom-unit">minutes</span>
            </div>
          )}
        </section>

        {/* ── Play button ── */}
        <div className="play-button-wrap">
          <button
            className={`play-button${canStart ? ' ready' : ''}`}
            onClick={startWork}
            disabled={!canStart}
            aria-label="Démarrer la session de focus"
          >
            {/* Play triangle */}
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <polygon points="6,4 20,12 6,20" />
            </svg>
          </button>

          {!canStart && (
            <p className="hint-text">Entre ta tâche pour démarrer</p>
          )}
        </div>
      </main>
    </div>
  );
}
