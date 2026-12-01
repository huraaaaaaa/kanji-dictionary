'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { StudyQueueItem, StudySessionRecord, StudyRating } from '@/types/users';
import { KanjiEntry } from '@/types';
import {
  getSRSData,
  saveSRSData,
  saveStudySession,
  getStreakData,
  saveStreakData,
  saveQuizWords,
} from '@/lib/userStorage';
import {
  buildSessionQueue,
  getAllVocabSorted,
  computeNextReview,
  createNewCard,
  ratingToQuality,
  VocabWithGrade,
} from '@/lib/srs';
import { updateStreak } from '@/lib/streaks';
import { getTodayString } from '@/lib/dateUtils';
import { useUserContext } from '@/context/UserContext';
import dictionaryData from '@/data/dictionary.json';

const NEW_WORDS_PER_DAY = 20;
const SESSION_DURATION = 15 * 60;

type SessionPhase = 'loading' | 'studying' | 'result';

interface CompletedCard {
  word: string;
  grade: number;
  quality: number;
  isNew: boolean;
}

const allVocab = getAllVocabSorted(dictionaryData as KanjiEntry[]);
const vocabMap = new Map<string, VocabWithGrade>(allVocab.map((v) => [v.word, v]));

export function useStudySession() {
  const { activeUser } = useUserContext();

  const [phase, setPhase] = useState<SessionPhase>('loading');
  const [queue, setQueue] = useState<StudyQueueItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [sessionSummary, setSessionSummary] = useState<StudySessionRecord | null>(null);
  const [ratings, setRatings] = useState<Record<StudyRating, number>>({
    again: 0, hard: 0, good: 0, easy: 0,
  });

  const queueRef = useRef<StudyQueueItem[]>([]);
  const completedRef = useRef<Map<string, CompletedCard>>(new Map());
  const seenWordsRef = useRef<Set<string>>(new Set()); // every word rated at least once
  const ratingsRef = useRef<Record<StudyRating, number>>({ again: 0, hard: 0, good: 0, easy: 0 });
  const elapsedRef = useRef(0);
  const startTimeRef = useRef('');
  const initialLengthRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (!activeUser) return;
    const srsData = getSRSData(activeUser.id);
    const today = getTodayString();
    const q = buildSessionQueue(srsData, allVocab, today, NEW_WORDS_PER_DAY);
    queueRef.current = q;
    initialLengthRef.current = q.length;
    startTimeRef.current = new Date().toISOString();
    setQueue(q);
    setPhase(q.length === 0 ? 'result' : 'studying');
  }, [activeUser]);

  useEffect(() => {
    if (phase !== 'studying') return;
    timerRef.current = setInterval(() => {
      elapsedRef.current += 1;
      setElapsed(elapsedRef.current);
      if (elapsedRef.current >= SESSION_DURATION) {
        setIsTimeUp(true);
      }
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  const finishSession = useCallback(() => {
    if (finishedRef.current || !activeUser) return;
    finishedRef.current = true;

    if (timerRef.current) clearInterval(timerRef.current);

    const srsData = getSRSData(activeUser.id);
    const newCards = { ...srsData.cards };

    completedRef.current.forEach(({ word, grade, quality }) => {
      const existing = newCards[word] ?? createNewCard(word, grade);
      newCards[word] = computeNextReview(existing, quality);
    });

    saveSRSData(activeUser.id, { cards: newCards });

    const today = getTodayString();
    const streakData = getStreakData(activeUser.id);
    saveStreakData(activeUser.id, updateStreak(streakData, today));

    const completed = Array.from(completedRef.current.values());
    const newWordsCount = completed.filter((c) => c.isNew).length;
    const reviewWordsCount = completed.filter((c) => !c.isNew).length;
    const correctCount = completed.filter((c) => c.quality >= 3).length;

    const record: StudySessionRecord = {
      id: `session_${Date.now()}`,
      date: today,
      startedAt: startTimeRef.current,
      completedAt: new Date().toISOString(),
      durationSeconds: elapsedRef.current,
      newWordsCount,
      reviewWordsCount,
      correctCount,
      ratings: { ...ratingsRef.current },
    };

    saveStudySession(activeUser.id, record);

    // Save all seen words for post-session quiz (even partially studied ones)
    const studiedWords = Array.from(seenWordsRef.current);
    saveQuizWords(activeUser.id, studiedWords);

    setSessionSummary(record);
    setPhase('result');
  }, [activeUser]);

  const flip = useCallback(() => {
    if (!isFlipped) setIsFlipped(true);
  }, [isFlipped]);

  const rate = useCallback(
    (rating: StudyRating) => {
      const q = queueRef.current;
      const item = q[currentIdx];
      if (!item || phase !== 'studying') return;

      const quality = ratingToQuality(rating);

      ratingsRef.current = { ...ratingsRef.current, [rating]: ratingsRef.current[rating] + 1 };
      setRatings({ ...ratingsRef.current });

      // Track every word seen (for quiz, regardless of pass count)
      seenWordsRef.current.add(item.word);

      let pushBack = false;

      if (rating === 'again' && !isTimeUp) {
        pushBack = true;
        // Reset passCount when pushed back via 'again'
        const newQ = [...q, { ...item, passCount: 0 }];
        queueRef.current = newQ;
        setQueue(newQ);
      } else if (item.isNew && !isTimeUp) {
        const newPassCount = item.passCount + 1;
        if (newPassCount < 2) {
          pushBack = true;
          const newQ = [...q, { ...item, passCount: newPassCount }];
          queueRef.current = newQ;
          setQueue(newQ);
        }
      }

      if (!pushBack) {
        // Mark as completed (update if word seen multiple times)
        completedRef.current.set(item.word, {
          word: item.word,
          grade: item.grade,
          quality,
          isNew: item.isNew,
        });
      }

      const nextIdx = currentIdx + 1;

      if (nextIdx >= queueRef.current.length) {
        finishSession();
      } else {
        setCurrentIdx(nextIdx);
        setIsFlipped(false);
      }
    },
    [currentIdx, phase, isTimeUp, finishSession]
  );

  useEffect(() => {
    if (phase !== 'studying' || !isTimeUp) return;
    // Auto-finish: either queue is exhausted, or no card is currently shown
    if (currentIdx >= queueRef.current.length || !queueRef.current[currentIdx]) {
      finishSession();
    }
  }, [isTimeUp, currentIdx, phase, finishSession]);

  const currentItem = queue[currentIdx] ?? null;
  const currentVocab = currentItem ? (vocabMap.get(currentItem.word) ?? null) : null;

  const uniqueCompleted = completedRef.current.size;
  const totalUnique = initialLengthRef.current;
  const seenCount = seenWordsRef.current.size;
  const completedWords = Array.from(seenWordsRef.current);

  return {
    phase,
    currentItem,
    currentVocab,
    isFlipped,
    elapsed,
    remaining: Math.max(0, SESSION_DURATION - elapsed),
    isTimeUp,
    sessionSummary,
    ratings,
    uniqueCompleted,
    totalUnique,
    seenCount,
    completedWords,
    flip,
    rate,
    finishSession,
  };
}
