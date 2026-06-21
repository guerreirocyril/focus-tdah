import { useState, useEffect, useRef, useCallback } from 'react';
import { trackEvent } from '../lib/analytics.js';

// ── Break durations (minutes) ──────────────────────────────────────────────
const BREAK_MAP = { 5: 1, 15: 3, 25: 5, 45: 9 };

function getBreakMinutes(workMinutes) {
  return BREAK_MAP[workMinutes] ?? Math.max(1, Math.round(workMinutes * 0.2));
}

// ── Web Audio chimes (no external files needed) ─────────────────────────────
let _ctx = null;

function getAudioCtx() {
  if (!_ctx || _ctx.state === 'closed') {
    _ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (_ctx.state === 'suspended') {
    _ctx.resume().catch(() => {});
  }
  return _ctx;
}

function playChime(type) {
  try {
    const ctx = getAudioCtx();
    const freqs =
      type === 'start' ? [523, 659, 784] :
      type === 'end'   ? [784, 880, 1047, 1319] :
      /* break */        [659, 523, 440];

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.17;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  } catch {
    // Audio not available — silently ignore
  }
}

// ── State machine ───────────────────────────────────────────────────────────
//
//  idle ──startWork──► running ──pause──► paused
//                         │               │
//                         │             resume──► running
//                         │               │
//                        stop           stop──► idle
//                         │
//                      (time=0)──► celebration ──(4s)──► break
//                                       │                  │
//                                     skip               (time=0 / skip)
//                                       │                  │
//                                       └──────────────────┴──► idle

export function useTimer() {
  const [phase, setPhase] = useState('idle');       // idle|running|paused|break|celebration
  const [timeLeft, setTimeLeft]   = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [task, setTask]           = useState('');
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [customDuration, setCustomDuration]     = useState('');
  const [sessionCount, setSessionCount]         = useState(0);

  // remember work duration so we can compute the following break
  const workMinsRef = useRef(25);

  // ── helpers ──────────────────────────────────────────────────────────────
  const getWorkMinutes = useCallback(() => {
    if (selectedDuration === 'custom') {
      const n = parseInt(customDuration, 10);
      return Number.isFinite(n) && n > 0 ? Math.min(n, 180) : 25;
    }
    return selectedDuration;
  }, [selectedDuration, customDuration]);

  // ── main timer tick ───────────────────────────────────────────────────────
  // Uses setTimeout (not setInterval) so every re-render reads fresh phase.
  useEffect(() => {
    if (phase !== 'running' && phase !== 'break') return;

    if (timeLeft === 0) {
      if (phase === 'running') {
        setSessionCount(c => c + 1);
        setPhase('celebration');
        playChime('end');
        trackEvent('focus_session_completed', { duration_minutes: workMinsRef.current });
      } else {
        // break finished
        setPhase('idle');
        playChime('start');
      }
      return;
    }

    const id = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, timeLeft]);

  // ── auto-start break after celebration ───────────────────────────────────
  useEffect(() => {
    if (phase !== 'celebration') return;

    const id = setTimeout(() => {
      const breakSecs = getBreakMinutes(workMinsRef.current) * 60;
      setTimeLeft(breakSecs);
      setTotalTime(breakSecs);
      setPhase('break');
      playChime('break');
    }, 4000);

    return () => clearTimeout(id);
  }, [phase]);

  // ── public actions ────────────────────────────────────────────────────────
  const startWork = useCallback(() => {
    const mins = getWorkMinutes();
    workMinsRef.current = mins;
    const secs = mins * 60;
    setTimeLeft(secs);
    setTotalTime(secs);
    setPhase('running');
    playChime('start');
    trackEvent('focus_session_started', { duration_minutes: mins });
  }, [getWorkMinutes]);

  const pause  = useCallback(() => setPhase('paused'), []);
  const resume = useCallback(() => setPhase('running'), []);

  const stop = useCallback(() => {
    setPhase('idle');
    setTimeLeft(0);
    setTotalTime(0);
  }, []);

  const skipBreak = useCallback(() => {
    setPhase('idle');
    setTimeLeft(0);
    setTotalTime(0);
  }, []);

  // used by Celebration "skip" button to go straight to break
  const skipCelebration = useCallback(() => {
    const breakSecs = getBreakMinutes(workMinsRef.current) * 60;
    setTimeLeft(breakSecs);
    setTotalTime(breakSecs);
    setPhase('break');
    playChime('break');
  }, []);

  return {
    phase,
    timeLeft,
    totalTime,
    task,        setTask,
    selectedDuration, setSelectedDuration,
    customDuration,   setCustomDuration,
    sessionCount,
    startWork,
    pause,
    resume,
    stop,
    skipBreak,
    skipCelebration,
    getWorkMinutes,
  };
}
