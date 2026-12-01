'use client';

import { StudyRating } from '@/types/users';

interface RatingButtonsProps {
  onRate: (rating: StudyRating) => void;
  disabled?: boolean;
}

const BUTTONS: { rating: StudyRating; label: string; sublabel: string; colorClass: string }[] = [
  { rating: 'again',  label: 'もう一度',   sublabel: '忘れた',   colorClass: 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100 active:bg-red-200' },
  { rating: 'hard',   label: 'むずかしい', sublabel: '難しかった', colorClass: 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100 active:bg-orange-200' },
  { rating: 'good',   label: 'おぼえた',   sublabel: 'よかった',   colorClass: 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100 active:bg-blue-200' },
  { rating: 'easy',   label: 'かんたん',   sublabel: 'らくらく',   colorClass: 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100 active:bg-green-200' },
];

export default function RatingButtons({ onRate, disabled }: RatingButtonsProps) {
  return (
    <div className="grid grid-cols-4 gap-2 w-full">
      {BUTTONS.map(({ rating, label, sublabel, colorClass }) => (
        <button
          key={rating}
          onClick={() => !disabled && onRate(rating)}
          disabled={disabled}
          className={`flex flex-col items-center justify-center gap-0.5 py-3 rounded-xl border font-medium transition-all min-h-[64px] disabled:opacity-40 ${colorClass}`}
        >
          <span className="text-sm font-bold leading-tight">{label}</span>
          <span className="text-xs opacity-70">{sublabel}</span>
        </button>
      ))}
    </div>
  );
}
