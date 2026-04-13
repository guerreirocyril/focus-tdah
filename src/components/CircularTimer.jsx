// CircularTimer — SVG progress ring with centered time display
//
// Props:
//   timeLeft  : seconds remaining (number)
//   totalTime : total seconds for this phase (number)
//   phase     : 'running' | 'paused' | 'break'

const SIZE   = 280;
const CX     = SIZE / 2;
const RADIUS = 112;
const SW     = 9;           // stroke width
const CIRC   = 2 * Math.PI * RADIUS;

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function timerColor(phase, progress) {
  if (phase === 'break')  return '#22d3ee';
  if (phase === 'paused') return '#475569';
  if (progress <= 0.10)   return '#f87171';   // danger red  — last 10%
  if (progress <= 0.25)   return '#fb923c';   // warning orange — last 25%
  return '#7c6ff7';                           // primary purple
}

function timerGlow(phase, progress) {
  if (phase === 'break')  return 'rgba(34,211,238,0.25)';
  if (phase === 'paused') return 'transparent';
  if (progress <= 0.10)   return 'rgba(248,113,113,0.25)';
  if (progress <= 0.25)   return 'rgba(251,146,60,0.2)';
  return 'rgba(124,111,247,0.22)';
}

export function CircularTimer({ timeLeft, totalTime, phase }) {
  const progress = totalTime > 0 ? timeLeft / totalTime : 1;
  const offset   = CIRC * (1 - progress);
  const color    = timerColor(phase, progress);
  const glow     = timerGlow(phase, progress);

  const statusLabel =
    phase === 'paused' ? 'en pause' :
    phase === 'break'  ? 'pause'    :
    'en focus';

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Outer glow ring (decorative) */}
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="ring-svg"
        aria-hidden="true"
        style={{ filter: phase !== 'paused' ? `drop-shadow(0 0 18px ${glow})` : 'none', transition: 'filter 0.4s ease' }}
      >
        {/* Background track */}
        <circle
          cx={CX} cy={CX} r={RADIUS}
          className="ring-track"
          strokeWidth={SW}
        />

        {/* Progress arc */}
        <circle
          cx={CX} cy={CX} r={RADIUS}
          className="ring-progress"
          stroke={color}
          strokeWidth={SW}
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          style={{
            transform: `rotate(-90deg)`,
            transformOrigin: `${CX}px ${CX}px`,
            transition: 'stroke-dashoffset 0.95s linear, stroke 0.45s ease',
          }}
        />
      </svg>

      {/* Time display (absolutely centred over SVG) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          pointerEvents: 'none',
        }}
        aria-live="polite"
        aria-label={`${formatTime(timeLeft)} restant — ${statusLabel}`}
      >
        <span className="ring-time">{formatTime(timeLeft)}</span>
        <span className="ring-label" style={{ color: phase === 'break' ? 'var(--break-color)' : undefined }}>
          {statusLabel}
        </span>
      </div>
    </div>
  );
}
