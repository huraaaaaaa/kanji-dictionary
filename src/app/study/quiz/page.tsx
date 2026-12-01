'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useUserContext } from '@/context/UserContext';
import { getQuizWords } from '@/lib/userStorage';
import { getAllVocabSorted, VocabWithGrade } from '@/lib/srs';
import { KanjiEntry } from '@/types';
import FuriganaHtml from '@/components/FuriganaHtml';
import dictionaryData from '@/data/dictionary.json';

const allVocab = getAllVocabSorted(dictionaryData as KanjiEntry[]);
const vocabMap = new Map<string, VocabWithGrade>(allVocab.map((v) => [v.word, v]));

interface Choice {
  key: string;           // plain meaning — used for identity / correctIndex lookup
  furigana?: string;     // HTML with <ruby> for display
}

interface Question {
  vocab: VocabWithGrade;
  choices: Choice[];
  correctIndex: number;
}

function buildQuestions(words: string[]): Question[] {
  return words
    .map((word) => vocabMap.get(word))
    .filter((v): v is VocabWithGrade => !!v)
    .map((vocab) => {
      const wrongPool = allVocab
        .filter((v) => v.word !== vocab.word && v.meaning)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((v): Choice => ({ key: v.meaning, furigana: v.meaningFurigana }));

      const correct: Choice = { key: vocab.meaning, furigana: vocab.meaningFurigana };
      const choices = [correct, ...wrongPool].sort(() => Math.random() - 0.5);
      const correctIndex = choices.findIndex((c) => c.key === vocab.meaning);
      return { vocab, choices, correctIndex };
    });
}

type AnswerState = 'unanswered' | number; // number = selected index

export default function QuizPage() {
  const router = useRouter();
  const { activeUser, mounted } = useUserContext();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answerState, setAnswerState] = useState<AnswerState>('unanswered');
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!mounted) return;
    if (!activeUser) {
      router.push('/users');
      return;
    }
    const words = getQuizWords(activeUser.id);
    if (words.length === 0) {
      router.push('/study');
      return;
    }
    setQuestions(buildQuestions(words));
  }, [mounted, activeUser]);

  const handleSelect = useCallback(
    (idx: number) => {
      if (answerState !== 'unanswered') return;
      setAnswerState(idx);
      if (idx === questions[currentQ].correctIndex) {
        setScore((s) => s + 1);
      }
    },
    [answerState, currentQ, questions]
  );

  const handleNext = useCallback(() => {
    const nextQ = currentQ + 1;
    if (nextQ >= questions.length) {
      setDone(true);
    } else {
      setCurrentQ(nextQ);
      setAnswerState('unanswered');
    }
  }, [currentQ, questions.length]);

  if (!mounted || !activeUser || questions.length === 0) return null;

  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    const emoji = pct === 100 ? '🏆' : pct >= 80 ? '🎉' : pct >= 60 ? '👍' : '📚';

    return (
      <div className="min-h-screen md:ml-20 flex flex-col items-center justify-center px-6 pb-28 md:pb-6 gap-6">
        <div className="text-6xl">{emoji}</div>
        <h1 className="text-2xl font-bold text-gray-800">テストおわり！</h1>

        <div className="bg-white rounded-3xl border border-gray-200 p-8 w-full max-w-sm text-center space-y-4">
          <p className="text-5xl font-bold text-blue-600">{pct}%</p>
          <p className="text-gray-500">
            {questions.length}問中 <span className="font-bold text-gray-800">{score}問</span> せいかい
          </p>
          {pct === 100 && (
            <p className="text-green-600 font-medium text-sm">ぜんもんせいかい！すごい！</p>
          )}
        </div>

        <div className="flex flex-col gap-3 w-full max-w-sm">
          <button
            onClick={() => {
              setCurrentQ(0);
              setAnswerState('unanswered');
              setScore(0);
              setDone(false);
              setQuestions(buildQuestions(getQuizWords(activeUser.id)));
            }}
            className="w-full bg-green-500 text-white font-bold py-4 rounded-2xl text-center text-lg"
          >
            もう一度テストする
          </button>
          <button
            onClick={() => router.push('/study')}
            className="w-full border border-gray-300 text-gray-600 font-medium py-4 rounded-2xl"
          >
            ホームにもどる
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentQ];
  const answered = answerState !== 'unanswered';

  return (
    <div className="min-h-screen md:ml-20 flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 md:left-20 z-10 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-2xl mx-auto flex items-center justify-between h-14 px-4">
          <button
            onClick={() => router.push('/study')}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
            aria-label="やめる"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          <span className="text-sm font-semibold text-gray-700">✏️ かくにんテスト</span>
          <span className="text-sm text-gray-500 font-medium">
            {currentQ + 1}/{questions.length}
          </span>
        </div>
        <div className="h-1 bg-gray-100">
          <div
            className="h-full bg-green-500 transition-all duration-300"
            style={{ width: `${((currentQ + (answered ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>
      </header>

      <main className="flex-1 flex flex-col px-4 pt-20 pb-28 md:pb-8 max-w-2xl mx-auto w-full gap-6">
        {/* Word card */}
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-8 w-full text-center">
            <p className="text-5xl font-bold text-gray-900 mb-3">{q.vocab.word}</p>
            <p className="text-xl text-gray-500">{q.vocab.reading}</p>
            <p className="text-xs text-gray-400 mt-4">
              {q.vocab.grade}年生
            </p>
          </div>
        </div>

        {/* Choices */}
        <div className="grid grid-cols-1 gap-3">
          {q.choices.map((choice, idx) => {
            const isCorrect = idx === q.correctIndex;
            const isSelected = answerState === idx;

            let colorClass = 'bg-white border-gray-200 text-gray-800 active:scale-98';
            if (answered) {
              if (isCorrect) {
                colorClass = 'bg-green-50 border-green-400 text-green-800';
              } else if (isSelected && !isCorrect) {
                colorClass = 'bg-red-50 border-red-400 text-red-800';
              } else {
                colorClass = 'bg-white border-gray-100 text-gray-400';
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                disabled={answered}
                className={`w-full border-2 rounded-2xl px-5 py-4 text-left font-medium text-base transition-all min-h-[64px] ${colorClass}`}
              >
                <span className="inline-block mr-3 text-gray-400 font-normal text-sm">
                  {String.fromCharCode(0x30A2 + idx * 2)}
                </span>
                {choice.furigana
                  ? <FuriganaHtml html={choice.furigana} />
                  : choice.key}
                {answered && isCorrect && (
                  <span className="ml-2 text-green-500">✓</span>
                )}
                {answered && isSelected && !isCorrect && (
                  <span className="ml-2 text-red-500">✗</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Next button */}
        {answered && (
          <button
            onClick={handleNext}
            className="w-full bg-blue-500 text-white font-bold py-4 rounded-2xl text-lg transition-all active:scale-95"
          >
            {currentQ + 1 >= questions.length ? 'けっかをみる' : 'つぎへ →'}
          </button>
        )}
      </main>
    </div>
  );
}
