'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import TopBar from '@/components/layout/TopBar';
import PageWrapper from '@/components/layout/PageWrapper';
import StreakCalendar from '@/components/study/StreakCalendar';
import StreakBadge from '@/components/study/StreakBadge';
import { useUserContext } from '@/context/UserContext';
import { useStreaks } from '@/hooks/useStreaks';
import { getSRSData, getStudySessions } from '@/lib/userStorage';
import { getDueCards, getNewWordsForSession, getAllVocabSorted } from '@/lib/srs';
import { getTodayString } from '@/lib/dateUtils';
import { KanjiEntry } from '@/types';
import { StudySessionRecord } from '@/types/users';
import dictionaryData from '@/data/dictionary.json';

const allVocab = getAllVocabSorted(dictionaryData as KanjiEntry[]);

interface DailyStats {
  dueCount: number;
  newCount: number;
  totalCards: number;
  alreadyDoneToday: boolean;
}

export default function StudyPage() {
  const router = useRouter();
  const { activeUser, mounted } = useUserContext();
  const { streak } = useStreaks();
  const [stats, setStats] = useState<DailyStats | null>(null);
  const [recentSessions, setRecentSessions] = useState<StudySessionRecord[]>([]);

  useEffect(() => {
    if (!mounted) return;
    if (!activeUser) {
      router.push('/users');
      return;
    }
    const srsData = getSRSData(activeUser.id);
    const today = getTodayString();
    const due = getDueCards(srsData, today);
    const newLimit = Math.max(2, 20 - Math.min(10, Math.floor(due.length / 2)));
    const newWords = getNewWordsForSession(srsData, allVocab, newLimit);
    const sessions = getStudySessions(activeUser.id);
    const alreadyDoneToday = sessions.length > 0 && sessions[0].date === today;

    setStats({
      dueCount: due.length,
      newCount: newWords.length,
      totalCards: due.length + newWords.length,
      alreadyDoneToday,
    });
    setRecentSessions(sessions.slice(0, 3));
  }, [mounted, activeUser]);

  if (!mounted || !activeUser || !stats) return null;

  return (
    <>
      <TopBar
        title={`${activeUser.name}の学習`}
        rightElement={<StreakBadge streak={streak.currentStreak} />}
      />
      <PageWrapper>
        {/* Today's stats */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-6 text-white mb-6">
          <p className="text-sm font-medium opacity-80 mb-3">今日のスケジュール</p>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="bg-white/20 rounded-2xl p-4 text-center">
              <p className="text-3xl font-bold">{stats.dueCount}</p>
              <p className="text-xs opacity-80 mt-1">復習カード</p>
            </div>
            <div className="bg-white/20 rounded-2xl p-4 text-center">
              <p className="text-3xl font-bold">{stats.newCount}</p>
              <p className="text-xs opacity-80 mt-1">新しい単語</p>
            </div>
          </div>

          {stats.totalCards === 0 ? (
            <div className="text-center py-2">
              <p className="text-lg font-bold">🎉 今日はぜんぶおわった！</p>
              <p className="text-xs opacity-80 mt-1">また明日ね</p>
            </div>
          ) : (
            <Link
              href="/study/session"
              className="block w-full bg-white text-blue-600 font-bold text-lg py-4 rounded-2xl text-center transition-all active:scale-95 shadow-sm"
            >
              {stats.alreadyDoneToday ? 'もう一度やる' : 'はじめる！'} ▶
            </Link>
          )}
        </div>

        {/* Streak info */}
        {streak.currentStreak > 0 && (
          <div className="flex items-center gap-3 bg-orange-50 rounded-2xl p-4 mb-6">
            <span className="text-3xl">🔥</span>
            <div>
              <p className="font-bold text-orange-700">
                {streak.currentStreak}日れんぞく！
              </p>
              <p className="text-xs text-orange-500">
                さいちょう {streak.longestStreak}日
              </p>
            </div>
          </div>
        )}

        {/* Calendar */}
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-600 mb-3">📅 がくしゅうカレンダー</h2>
          <StreakCalendar studiedDates={streak.studiedDates} />
        </div>

        {/* Recent sessions */}
        {recentSessions.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-600 mb-3">📊 さいきんのきろく</h2>
            <div className="space-y-2">
              {recentSessions.map((s) => {
                const pct = s.correctCount + s.reviewWordsCount + s.newWordsCount > 0
                  ? Math.round((s.correctCount / (s.reviewWordsCount + s.newWordsCount || 1)) * 100)
                  : 0;
                return (
                  <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        新 {s.newWordsCount}語 ＋ 復習 {s.reviewWordsCount}枚
                      </p>
                      <p className="text-xs text-gray-400">{s.date}</p>
                    </div>
                    <span className="text-base font-bold text-blue-600">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </PageWrapper>
    </>
  );
}
