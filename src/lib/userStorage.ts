import { UserProfile, SRSData, StreakData, StudySessionRecord, UserColor } from '@/types/users';
import { ProgressData } from '@/types';

const KEYS = {
  users: 'kd_users',
  activeUser: 'kd_active_user',
  progress: (id: string) => `kd_progress_${id}`,
  srs: (id: string) => `kd_srs_${id}`,
  streaks: (id: string) => `kd_streaks_${id}`,
  sessions: (id: string) => `kd_study_sessions_${id}`,
  quizWords: (id: string) => `kd_quiz_words_${id}`,
};

function readKey<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeKey(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded
  }
}

export function getUsers(): UserProfile[] {
  return readKey<UserProfile[]>(KEYS.users, []);
}

export function saveUsers(users: UserProfile[]): void {
  writeKey(KEYS.users, users);
}

export function getActiveUserId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(KEYS.activeUser);
}

export function setActiveUserId(id: string | null): void {
  if (typeof window === 'undefined') return;
  if (id === null) {
    localStorage.removeItem(KEYS.activeUser);
  } else {
    localStorage.setItem(KEYS.activeUser, id);
  }
}

export function createUser(name: string, avatar: string, color: UserColor): UserProfile {
  const id = `usr_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const user: UserProfile = { id, name, avatar, color, createdAt: new Date().toISOString() };
  saveUsers([...getUsers(), user]);
  return user;
}

export function updateUser(
  id: string,
  updates: Partial<Pick<UserProfile, 'name' | 'avatar' | 'color'>>
): void {
  saveUsers(getUsers().map((u) => (u.id === id ? { ...u, ...updates } : u)));
}

export function deleteUser(id: string): void {
  saveUsers(getUsers().filter((u) => u.id !== id));
  if (typeof window !== 'undefined') {
    localStorage.removeItem(KEYS.progress(id));
    localStorage.removeItem(KEYS.srs(id));
    localStorage.removeItem(KEYS.streaks(id));
    localStorage.removeItem(KEYS.sessions(id));
  }
}

const DEFAULT_PROGRESS: ProgressData = {
  learnedWords: [],
  favoriteWords: [],
  difficultWords: [],
  testHistory: [],
};

export function getProgressForUser(userId: string): ProgressData {
  return readKey<ProgressData>(KEYS.progress(userId), DEFAULT_PROGRESS);
}

export function saveProgressForUser(userId: string, data: ProgressData): void {
  writeKey(KEYS.progress(userId), data);
}

export function resetProgressForUser(userId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(KEYS.progress(userId));
}

const DEFAULT_SRS: SRSData = { cards: {} };

export function getSRSData(userId: string): SRSData {
  return readKey<SRSData>(KEYS.srs(userId), DEFAULT_SRS);
}

export function saveSRSData(userId: string, data: SRSData): void {
  writeKey(KEYS.srs(userId), data);
}

const DEFAULT_STREAK: StreakData = {
  currentStreak: 0,
  longestStreak: 0,
  lastStudyDate: '',
  studiedDates: [],
};

export function getStreakData(userId: string): StreakData {
  return readKey<StreakData>(KEYS.streaks(userId), DEFAULT_STREAK);
}

export function saveStreakData(userId: string, data: StreakData): void {
  writeKey(KEYS.streaks(userId), data);
}

export function getStudySessions(userId: string): StudySessionRecord[] {
  return readKey<StudySessionRecord[]>(KEYS.sessions(userId), []);
}

export function saveStudySession(userId: string, session: StudySessionRecord): void {
  const existing = getStudySessions(userId);
  writeKey(KEYS.sessions(userId), [session, ...existing].slice(0, 100));
}

export function saveQuizWords(userId: string, words: string[]): void {
  writeKey(KEYS.quizWords(userId), words);
}

export function getQuizWords(userId: string): string[] {
  return readKey<string[]>(KEYS.quizWords(userId), []);
}

export function migrateIfNeeded(): void {
  if (typeof window === 'undefined') return;
  const usersExist = localStorage.getItem(KEYS.users) !== null;
  if (usersExist) return;

  const oldProgress = localStorage.getItem('kd_progress');
  const id = `usr_${Date.now().toString(36)}`;
  const user: UserProfile = {
    id,
    name: 'はじめてのユーザー',
    avatar: '🐣',
    color: 'blue',
    createdAt: new Date().toISOString(),
  };

  saveUsers([user]);

  if (oldProgress) {
    localStorage.setItem(KEYS.progress(id), oldProgress);
    localStorage.removeItem('kd_progress');
  }

  setActiveUserId(id);
}
