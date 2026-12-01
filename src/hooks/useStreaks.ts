'use client';

import { useState, useEffect, useCallback } from 'react';
import { StreakData } from '@/types/users';
import { getStreakData, saveStreakData } from '@/lib/userStorage';
import { updateStreak } from '@/lib/streaks';
import { getTodayString } from '@/lib/dateUtils';
import { useUserContext } from '@/context/UserContext';

const DEFAULT: StreakData = {
  currentStreak: 0,
  longestStreak: 0,
  lastStudyDate: '',
  studiedDates: [],
};

export function useStreaks() {
  const { activeUser } = useUserContext();
  const [streak, setStreak] = useState<StreakData>(DEFAULT);

  useEffect(() => {
    if (!activeUser) {
      setStreak(DEFAULT);
      return;
    }
    setStreak(getStreakData(activeUser.id));
  }, [activeUser]);

  const recordStudyDay = useCallback(() => {
    if (!activeUser) return;
    const today = getTodayString();
    setStreak((prev) => {
      const updated = updateStreak(prev, today);
      saveStreakData(activeUser.id, updated);
      return updated;
    });
  }, [activeUser]);

  return { streak, recordStudyDay };
}
