'use client';

import { useState } from 'react';
import { buildCalendarMonth } from '@/lib/streaks';
import { getTodayString } from '@/lib/dateUtils';

interface StreakCalendarProps {
  studiedDates: string[];
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export default function StreakCalendar({ studiedDates }: StreakCalendarProps) {
  const today = getTodayString();
  const [year, setYear] = useState(() => parseInt(today.slice(0, 4)));
  const [month, setMonth] = useState(() => parseInt(today.slice(5, 7)));

  const days = buildCalendarMonth(studiedDates, year, month);

  const prevMonth = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 12) { setYear(y => y + 1); setMonth(1); }
    else setMonth(m => m + 1);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <span className="text-sm font-bold text-gray-700">
          {year}<ruby>年<rt>ねん</rt></ruby>{month}<ruby>月<rt>がつ</rt></ruby>
        </span>
        <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">
            {d}
          </div>
        ))}
        {days.map((day, i) => (
          <div key={i} className="flex items-center justify-center">
            {day.isEmpty ? (
              <div className="w-8 h-8" />
            ) : (
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors
                  ${day.isStudied && day.isToday ? 'bg-green-500 text-white ring-2 ring-green-300' : ''}
                  ${day.isStudied && !day.isToday ? 'bg-green-100 text-green-700' : ''}
                  ${!day.isStudied && day.isToday ? 'ring-2 ring-blue-400 text-blue-600 font-bold' : ''}
                  ${!day.isStudied && !day.isToday ? 'text-gray-400' : ''}
                `}
              >
                {day.isStudied && !day.isToday ? '✓' : day.day}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
