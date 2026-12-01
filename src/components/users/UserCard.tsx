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
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden min-w-[160px]">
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
