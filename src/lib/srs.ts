import { SRSCard, SRSData, StudyQueueItem } from '@/types/users';
import { VocabEntry, KanjiEntry } from '@/types';
import { getTodayString, addDaysToString } from '@/lib/dateUtils';

export interface VocabWithGrade extends VocabEntry {
  grade: number;
  kanjiId: number;
}

export function ratingToQuality(rating: 'again' | 'hard' | 'good' | 'easy'): number {
  const map = { again: 0, hard: 2, good: 4, easy: 5 };
  return map[rating];
}

export function computeNextReview(card: SRSCard, quality: number): SRSCard {
  const today = getTodayString();
  let { interval, easeFactor, repetitions, lapses } = card;

  if (quality < 3) {
    if (quality === 0) lapses += 1;
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  easeFactor = Math.max(1.3, easeFactor);

  return {
    ...card,
    interval,
    easeFactor,
    repetitions,
    lapses,
    nextReview: addDaysToString(today, interval),
    lastReview: today,
    introduced: true,
  };
}

export function createNewCard(word: string, grade: number): SRSCard {
  const today = getTodayString();
  return {
    word,
    grade,
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReview: today,
    lastReview: today,
    introduced: false,
    lapses: 0,
  };
}

export function getAllVocabSorted(entries: KanjiEntry[]): VocabWithGrade[] {
  return [...entries]
    .sort((a, b) => a.grade - b.grade || a.id - b.id)
    .flatMap((entry) =>
      entry.vocabulary.map((v) => ({ ...v, grade: entry.grade, kanjiId: entry.id }))
    );
}

export function getDueCards(srsData: SRSData, today: string): SRSCard[] {
  return Object.values(srsData.cards)
    .filter((c) => c.introduced && c.nextReview <= today)
    .sort((a, b) => a.nextReview.localeCompare(b.nextReview));
}

export function getNewWordsForSession(
  srsData: SRSData,
  allVocab: VocabWithGrade[],
  limit: number
): VocabWithGrade[] {
  const known = new Set(Object.keys(srsData.cards));
  return allVocab.filter((v) => !known.has(v.word)).slice(0, limit);
}

export function buildSessionQueue(
  srsData: SRSData,
  allVocab: VocabWithGrade[],
  today: string,
  newWordsPerDay = 20
): StudyQueueItem[] {
  const dueCards = getDueCards(srsData, today).slice(0, 20);
  const newLimit = Math.max(2, newWordsPerDay - Math.min(5, Math.floor(dueCards.length / 2)));
  const newVocab = getNewWordsForSession(srsData, allVocab, newLimit);

  const result: StudyQueueItem[] = [];
  let newIdx = 0;

  for (let i = 0; i < dueCards.length; i++) {
    if (i > 0 && i % 3 === 0 && newIdx < newVocab.length) {
      const nv = newVocab[newIdx++];
      result.push({ word: nv.word, grade: nv.grade, isNew: true, passCount: 0 });
    }
    result.push({ word: dueCards[i].word, grade: dueCards[i].grade, isNew: false, passCount: 0 });
  }

  while (newIdx < newVocab.length) {
    const nv = newVocab[newIdx++];
    result.push({ word: nv.word, grade: nv.grade, isNew: true, passCount: 0 });
  }

  return result;
}
