'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUserContext } from '@/context/UserContext';
import { useStudySession } from '@/hooks/useStudySession';
import StudyCard from '@/components/study/StudyCard';
import RatingButtons from '@/components/study/RatingButtons';
import SessionTimer from '@/components/study/SessionTimer';

export default function StudySessionPage() {
  const router = useRouter();
  const { activeUser, mounted } = useUserContext();
  const {
    phase,
    currentItem,
    currentVocab,
    isFlipped,
    remaining,
    isTimeUp,
    sessionSummary,
    uniqueCompleted,
    totalUnique,
    seenCount,
    completedWords,
    flip,
    rate,
    finishSession,
  } = useStudySession();

  useEffect(() => {
    if (mounted && !activeUser) router.push('/users');
  }, [mounted, activeUser]);

  if (!mounted || !activeUser) return null;

  if (phase === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400 animate-pulse">よみこみ中…</p>
      </div>
    );
  }

  if (phase === 'result') {
    const summary = sessionSummary;
    const totalDone = (summary?.newWordsCount ?? 0) + (summary?.reviewWordsCount ?? 0);
    const pct = totalDone > 0 ? Math.round(((summary?.correctCount ?? 0) / totalDone) * 100) : 0;
    const mins = Math.floor((summary?.durationSeconds ?? 0) / 60);
    const secs = (summary?.durationSeconds ?? 0) % 60;

    return (
      <div className="min-h-screen md:ml-20 flex flex-col items-center justify-center px-6 pb-28 md:pb-6 gap-6">
        <div className="text-6xl">{pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '📚'}</div>
        <h1 className="text-2xl font-bold text-gray-800">
          お<ruby>疲<rt>つか</rt></ruby>れ様！
        </h1>

        {summary ? (
          <div className="bg-white rounded-3xl border border-gray-200 p-6 w-full max-w-sm space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-3xl font-bold text-blue-600">{pct}%</p>
                <p className="text-xs text-gray-500 mt-1"><ruby>正解率<rt>せいかいりつ</rt></ruby></p>
              </div>
              <div>
                <p className="text-3xl font-bold text-green-600">{summary.newWordsCount}</p>
                <p className="text-xs text-gray-500 mt-1">新しい語</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-purple-600">{summary.reviewWordsCount}</p>
                <p className="text-xs text-gray-500 mt-1">復習完了</p>
              </div>
            </div>
            <p className="text-center text-sm text-gray-400">
              {mins > 0 ? `${mins}分` : ''}{secs}秒 がんばった！
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-gray-200 p-6 w-full max-w-sm text-center">
            <p className="text-gray-500">今日はカードがありません。<br />また明日ね！</p>
          </div>
        )}

        <div className="flex flex-col gap-3 w-full max-w-sm">
          {completedWords.length > 0 && (
            <Link
              href="/study/quiz"
              className="w-full bg-green-500 text-white font-bold py-4 rounded-2xl text-center text-lg flex items-center justify-center gap-2"
            >
              <span>✏️</span>
              <span>テストする！</span>
              <span className="text-sm font-normal opacity-80">({completedWords.length}語)</span>
            </Link>
          )}
          <Link
            href="/study"
            className="w-full bg-blue-500 text-white font-bold py-4 rounded-2xl text-center text-lg"
          >
            ホームにもどる
          </Link>
          <button
            onClick={() => window.location.reload()}
            className="w-full border border-gray-300 text-gray-600 font-medium py-3 rounded-2xl"
          >
            もう一度やる
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen md:ml-20 flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 md:left-20 z-10 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-2xl mx-auto flex items-center justify-between h-14 px-4">
          <button
            onClick={() => {
              if (seenCount === 0) {
                router.push('/study');
              } else {
                finishSession();
              }
            }}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
            aria-label="やめる"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          <SessionTimer remaining={remaining} isTimeUp={isTimeUp} />

          <span className="text-sm text-gray-500 font-medium min-w-[48px] text-right">
            {uniqueCompleted}/{totalUnique}
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-gray-100">
          <div
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${totalUnique > 0 ? (uniqueCompleted / totalUnique) * 100 : 0}%` }}
          />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col justify-between gap-4 px-4 pt-20 pb-28 md:pb-8 max-w-2xl mx-auto w-full">
        {currentItem && currentVocab ? (
          <>
            <div className="flex-1 flex items-center">
              <StudyCard
                item={currentItem}
                vocab={currentVocab}
                isFlipped={isFlipped}
                onFlip={flip}
              />
            </div>

            <div className={`transition-all duration-300 ${isFlipped ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
              <RatingButtons onRate={rate} disabled={!isFlipped} />
            </div>

            {isTimeUp && (
              <button
                onClick={() => { finishSession(); }}
                className="w-full bg-orange-500 text-white font-bold py-4 rounded-2xl text-center text-base animate-pulse"
              >
                ⏱️ じかんきれ！おわる
              </button>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-gray-400 animate-pulse">おわったよ！</p>
          </div>
        )}
      </main>
    </div>
  );
}
