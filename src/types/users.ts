export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  color: UserColor;
  createdAt: string;
}

export type UserColor = 'blue' | 'pink' | 'green' | 'amber' | 'purple' | 'rose';

export const USER_COLORS: UserColor[] = ['blue', 'pink', 'green', 'amber', 'purple', 'rose'];

export const COLOR_CLASSES: Record<UserColor, { bg: string; text: string; ring: string; activeBg: string }> = {
  blue:   { bg: 'bg-blue-100',   text: 'text-blue-700',   ring: 'ring-blue-400',   activeBg: 'bg-blue-500' },
  pink:   { bg: 'bg-pink-100',   text: 'text-pink-700',   ring: 'ring-pink-400',   activeBg: 'bg-pink-500' },
  green:  { bg: 'bg-green-100',  text: 'text-green-700',  ring: 'ring-green-400',  activeBg: 'bg-green-500' },
  amber:  { bg: 'bg-amber-100',  text: 'text-amber-700',  ring: 'ring-amber-400',  activeBg: 'bg-amber-500' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-700', ring: 'ring-purple-400', activeBg: 'bg-purple-500' },
  rose:   { bg: 'bg-rose-100',   text: 'text-rose-700',   ring: 'ring-rose-400',   activeBg: 'bg-rose-500' },
};

export const AVATAR_OPTIONS = [
  '🐼', '🐸', '🦊', '🐧', '🐬', '🦁', '🐙', '🦋',
  '🐳', '🐨', '🌸', '⚡', '🌈', '🍀', '🎯', '🚀',
  '⭐', '🎵', '🍎', '🎃',
];

export interface SRSCard {
  word: string;
  grade: number;
  interval: number;
  easeFactor: number;
  repetitions: number;
  nextReview: string;
  lastReview: string;
  introduced: boolean;
  lapses: number;
}

export interface SRSData {
  cards: Record<string, SRSCard>;
}

export type StudyRating = 'again' | 'hard' | 'good' | 'easy';

export interface StudySessionRecord {
  id: string;
  date: string;
  startedAt: string;
  completedAt?: string;
  durationSeconds: number;
  newWordsCount: number;
  reviewWordsCount: number;
  correctCount: number;
  ratings: Record<StudyRating, number>;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string;
  studiedDates: string[];
}

export interface StudyQueueItem {
  word: string;
  grade: number;
  isNew: boolean;
  passCount: number;
}
