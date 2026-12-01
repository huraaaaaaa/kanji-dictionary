'use client';

const TOTAL = 15 * 60;
const RADIUS = 22;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface SessionTimerProps {
  remaining: number;
  isTimeUp: boolean;
}

export default function SessionTimer({ remaining, isTimeUp }: SessionTimerProps) {
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const progress = remaining / TOTAL;
  const dash = CIRCUMFERENCE * progress;

  const colorClass = isTimeUp
    ? 'text-red-500'
    : remaining < 60
    ? 'text-orange-500'
    : 'text-blue-600';

  const strokeColor = isTimeUp ? '#ef4444' : remaining < 60 ? '#f97316' : '#3b82f6';

  return (
    <div className="flex items-center gap-2">
      <svg width="56" height="56" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={RADIUS} fill="none" stroke="#e5e7eb" strokeWidth="3" />
        <circle
          cx="28"
          cy="28"
          r={RADIUS}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeDasharray={`${dash} ${CIRCUMFERENCE}`}
          strokeLinecap="round"
          transform="rotate(-90 28 28)"
          style={{ transition: 'stroke-dasharray 0.5s linear, stroke 0.3s' }}
        />
        <text
          x="28"
          y="33"
          textAnchor="middle"
          fontSize="11"
          fontWeight="bold"
          fill={strokeColor}
          fontFamily="sans-serif"
        >
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </text>
      </svg>
      {isTimeUp && (
        <span className="text-sm font-bold text-red-500 animate-pulse">じかんきれ！</span>
      )}
    </div>
  );
}
