'use client';

import { useEffect } from 'react';
import { StudyQueueItem } from '@/types/users';
import { VocabWithGrade } from '@/lib/srs';
import { useTTS } from '@/hooks/useTTS';
import FuriganaHtml from '@/components/FuriganaHtml';

interface StudyCardProps {
  item: StudyQueueItem;
  vocab: VocabWithGrade;
  isFlipped: boolean;
  onFlip: () => void;
}

export default function StudyCard({ item, vocab, isFlipped, onFlip }: StudyCardProps) {
  const { speak, isSupported } = useTTS();

  useEffect(() => {
    if (isFlipped && isSupported) {
      speak(vocab.reading);
    }
  }, [isFlipped]);

  return (
    <div className="card-container w-full" style={{ perspective: '1000px' }}>
      <div
        className="card-inner relative w-full"
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 0.45s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          minHeight: '340px',
        }}
      >
        {/* Front */}
        <div
          className="card-face absolute inset-0 bg-white rounded-3xl shadow-md border border-gray-100 flex flex-col items-center justify-center gap-4 p-8 cursor-pointer select-none"
          style={{ backfaceVisibility: 'hidden' }}
          onClick={onFlip}
        >
          {item.isNew && (
            <span className="absolute top-4 left-4 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              NEW
            </span>
          )}
          <p className="text-5xl font-bold text-gray-900 text-center leading-tight">
            {vocab.word}
          </p>
          <p className="text-xl text-gray-500">{vocab.reading}</p>
          <p className="text-sm text-gray-400 mt-4 flex items-center gap-1.5">
            <span>👆</span> タップして<ruby>確認<rt>かくにん</rt></ruby>
          </p>
        </div>

        {/* Back */}
        <div
          className="card-face absolute inset-0 bg-white rounded-3xl shadow-md border border-blue-100 flex flex-col gap-4 p-6 overflow-y-auto"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-gray-900">{vocab.word}</p>
              <p className="text-base text-gray-500">{vocab.reading}</p>
            </div>
            {isSupported && (
              <button
                onClick={() => speak(vocab.reading)}
                className="p-2 rounded-full bg-blue-50 text-blue-500 hover:bg-blue-100"
                aria-label="読み上げ"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              </button>
            )}
          </div>

          <div className="h-px bg-gray-100" />

          <div>
            <p className="text-xs text-gray-400 font-medium mb-1">いみ</p>
            <div className="text-base text-gray-800 leading-relaxed">
              {vocab.meaningFurigana
                ? <FuriganaHtml html={vocab.meaningFurigana} />
                : vocab.meaning}
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-400 font-medium mb-1">れいぶん</p>
            <div className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-3">
              {vocab.exampleFurigana
                ? <FuriganaHtml html={vocab.exampleFurigana} />
                : vocab.example}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
