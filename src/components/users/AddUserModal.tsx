'use client';

import { useState } from 'react';
import { UserColor, USER_COLORS, AVATAR_OPTIONS, COLOR_CLASSES, UserProfile } from '@/types/users';

interface AddUserModalProps {
  onSave: (name: string, avatar: string, color: UserColor) => void;
  onCancel: () => void;
  initial?: Pick<UserProfile, 'name' | 'avatar' | 'color'>;
  title?: string;
}

export default function AddUserModal({
  onSave,
  onCancel,
  initial,
  title = 'あたらしいユーザー',
}: AddUserModalProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [avatar, setAvatar] = useState(initial?.avatar ?? AVATAR_OPTIONS[0]);
  const [color, setColor] = useState<UserColor>(initial?.color ?? 'blue');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(trimmed, avatar, color);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative w-full md:max-w-sm bg-white rounded-t-3xl md:rounded-2xl p-6 pb-8 md:pb-6 shadow-xl">
        <h2 className="text-lg font-bold text-gray-800 mb-6 text-center">{title}</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name input */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">なまえ</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 8))}
              placeholder="なまえをいれてね"
              maxLength={8}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-400"
              autoFocus
            />
          </div>

          {/* Avatar picker */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">アバター</label>
            <div className="grid grid-cols-10 gap-1.5">
              {AVATAR_OPTIONS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setAvatar(em)}
                  className={`w-9 h-9 text-xl rounded-lg flex items-center justify-center transition-all ${
                    avatar === em
                      ? 'bg-blue-100 ring-2 ring-blue-400 scale-110'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">カラー</label>
            <div className="flex gap-3">
              {USER_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-9 h-9 rounded-full transition-all ${COLOR_CLASSES[c].activeBg} ${
                    color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'opacity-60 hover:opacity-80'
                  }`}
                  aria-label={c}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${COLOR_CLASSES[color].bg}`}
            >
              {avatar}
            </div>
            <span className="font-bold text-gray-800">{name || 'なまえ'}</span>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-600 font-medium"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 py-3 rounded-xl bg-blue-500 text-white font-bold disabled:opacity-40"
            >
              きめる！
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
