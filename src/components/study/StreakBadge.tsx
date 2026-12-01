interface StreakBadgeProps {
  streak: number;
}

export default function StreakBadge({ streak }: StreakBadgeProps) {
  if (streak === 0) return null;
  return (
    <span className="flex items-center gap-1 text-sm font-bold text-orange-500 bg-orange-50 px-2.5 py-1 rounded-full">
      🔥 {streak}<ruby>日<rt>にち</rt></ruby>
    </span>
  );
}
