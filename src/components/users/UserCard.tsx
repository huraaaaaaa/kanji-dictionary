'use client';

import { useRef, useState } from 'react';
import { UserProfile, COLOR_CLASSES } from '@/types/users';
import UserAvatar from './UserAvatar';

interface UserCardProps {
  user: UserProfile;
  streak: number;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function UserCard({ user, streak, onSelect, onEdit, onDelete }: UserCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const colors = COLOR_CLASSES[user.color];

  const handleTouchStart = () => {
    longPressTimer.current = setTimeout(() => setMenuOpen(true), 400);
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  return (
    <div className="relative">
      {/* Edit button — always visible in top-right corner */}
      <button
        onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v); }}
        className="absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/70 hover:bg-white text-gray-400 hover:text-gray-700 transition-colors shadow-sm"
        aria-label="編集"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />
        </svg>
      </button>

      <button
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onContextMenu={(e) => { e.preventDefault(); setMenuOpen(true); }}
        onClick={() => { if (!menuOpen) onSelect(); }}
        className={`w-full flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all active:scale-95 ${colors.bg} border-transparent hover:border-current hover:${colors.ring}`}
      >
        <UserAvatar user={user} size="lg" />
        <span className="font-bold text-gray-800 text-base">{user.name}</span>
        {streak > 0 ? (
          <span className="flex items-center gap-1 text-sm font-medium text-orange-500">
            🔥 {streak}<ruby>日<rt>にち</rt></ruby>れんぞく
          </span>
        ) : (
          <span className="text-sm text-gray-400">まだはじめてない</span>
        )}
      </button>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
          <div className="absolute top-10 right-2 z-50 bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden min-w-[160px]">
            <button
              onClick={() => { setMenuOpen(false); onEdit(); }}
              className="w-full px-4 py-3 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              ✏️ なまえをかえる
            </button>
            <button
              onClick={() => {
                setMenuOpen(false);
                if (confirm(`${user.name}のデータをすべて消しますか？`)) onDelete();
              }}
              className="w-full px-4 py-3 text-left text-sm font-medium text-red-500 hover:bg-red-50 border-t border-gray-100"
            >
              🗑️ さくじょする
            </button>
          </div>
        </>
      )}
    </div>
  );
}
