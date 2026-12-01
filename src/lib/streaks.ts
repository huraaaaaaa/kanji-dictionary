import { StreakData } from '@/types/users';
import { getTodayString, getYesterdayString } from '@/lib/dateUtils';

export function updateStreak(streak: StreakData, today: string): StreakData {
  const { lastStudyDate, currentStreak, longestStreak, studiedDates } = streak;

  if (lastStudyDate === today) return streak;

  const yesterday = getYesterdayString(today);
  const newStreak = lastStudyDate === yesterday ? currentStreak + 1 : 1;
  const newLongest = Math.max(longestStreak, newStreak);
  const newDates = studiedDates.includes(today) ? studiedDates : [...studiedDates, today].sort();

  return {
    currentStreak: newStreak,
    longestStreak: newLongest,
    lastStudyDate: today,
    studiedDates: newDates,
  };
}

export interface CalendarDay {
  date: string;
  day: number;
  isStudied: boolean;
  isToday: boolean;
  isEmpty: boolean;
}

export function buildCalendarMonth(studiedDates: string[], year: number, month: number): CalendarDay[] {
  const today = getTodayString();
  const studiedSet = new Set(studiedDates);
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const startDow = firstDay.getDay();
  const totalDays = lastDay.getDate();

  const days: CalendarDay[] = [];

  for (let i = 0; i < startDow; i++) {
    days.push({ date: '', day: 0, isStudied: false, isToday: false, isEmpty: true });
  }

  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    days.push({
      date: dateStr,
      day: d,
      isStudied: studiedSet.has(dateStr),
      isToday: dateStr === today,
      isEmpty: false,
    });
  }

  return days;
}
