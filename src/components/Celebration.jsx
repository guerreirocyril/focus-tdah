// Celebration — confetti rain + animated checkmark + "Bravo!" message.
// Props:
//   task           : string  — the task the user just completed
//   onSkip         : fn      — immediately go to break (skip the wait)

import { useRef } from 'react';

// ── Confetti config ──────────────────────────────────────────────────────────
const COLORS = [
  '#7c6ff7', '#a78bfa', '#34d399', '#f9a8d4',
  '#fbbf24', '#60a5fa', '#f87171', '#fb923c', '#4ade80',
];

const PIECE_COUNT = 70;

function rand(a, b) { return a + Math.random() * (b - a); }

function generatePieces() {
  return Array.from({ length: PIECE_COUNT }, (_, i) => ({
    id: i,
    x: rand(0, 100),               // % from left
    size: rand(6, 14),              // px
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    delay: rand(0, 2.2),            // seconds
    duration: rand(2.4, 4.2),       // seconds
    drift: rand(-90, 90),           // px horizontal drift at bottom
    rot: rand(360, 1080),           // final rotation in deg
    round: Math.random() > 0.45,    // circle vs rectangle
  }));
}

// ── Component ─────────────────────────────────────────────────────────────────
export function Celebration({ task, onSkip }) {
  // Generate pieces once per mount — useRef keeps them stable across renders
  const piecesRef = useRef(null);
  if (!piecesRef.current) piecesRef.current = generatePieces();
  const pieces = piecesRef.current;

  return (
    <div className="celebration-screen">

      {/* ── Confetti ── */}
      <div className="confetti-layer" aria-hidden="true">
        {pieces.map(p => (
          <div
            key={p.id}
            className={`cp${p.round ? ' cp-round' : ''}`}
            style={{
              left: `${p.x}%`,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              animationName: 'cp-fall',
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              animationFillMode: 'both',
              animationTimingFunction: 'linear',
              '--drift': `${p.drift}px`,
              '--rot': `${p.rot}deg`,
            }}
          />
        ))}
      </div>

      {/* ── Main content ── */}
      <div className="celebration-body">

        {/* Animated checkmark */}
        <svg
          className="checkmark-svg"
          viewBox="0 0 60 60"
          aria-hidden="true"
        >
          <circle
            className="ck-circle"
            cx="30" cy="30" r="28"
          />
          <path
            className="ck-check"
            d="M17 31 l9 9 17 -17"
          />
        </svg>

        <h1 className="cel-title">Bravo&nbsp;! 🎉</h1>

        {task && (
          <p className="cel-task">"{task}"</p>
        )}

        <p className="cel-note">
          Pause dans quelques secondes…
        </p>

        <button
          className="cel-skip"
          onClick={onSkip}
          aria-label="Passer directement à la pause"
        >
          Commencer la pause →
        </button>
      </div>
    </div>
  );
}
