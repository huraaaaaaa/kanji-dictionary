'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserProfile, UserColor } from '@/types/users';
import { getStreakData } from '@/lib/userStorage';
import { useUsers } from '@/hooks/useUsers';
import UserCard from '@/components/users/UserCard';
import AddUserModal from '@/components/users/AddUserModal';

type ModalMode = 'add' | 'edit';

export default function UsersPage() {
  const router = useRouter();
  const { users, mounted, addUser, editUser, removeUser, switchUser } = useUsers();
  const [modalMode, setModalMode] = useState<ModalMode | null>(null);
  const [editTarget, setEditTarget] = useState<UserProfile | null>(null);
  const [streaks, setStreaks] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!mounted) return;
    const s: Record<string, number> = {};
    users.forEach((u) => {
      s[u.id] = getStreakData(u.id).currentStreak;
    });
    setStreaks(s);
    if (users.length === 0) setModalMode('add');
  }, [mounted, users]);

  const handleSave = (name: string, avatar: string, color: UserColor) => {
    if (modalMode === 'edit' && editTarget) {
      editUser(editTarget.id, { name, avatar, color });
    } else {
      const newUser = addUser(name, avatar, color);
      switchUser(newUser.id);
      router.push('/study');
      return;
    }
    setModalMode(null);
    setEditTarget(null);
  };

  const handleSelect = (user: UserProfile) => {
    switchUser(user.id);
    router.push('/study');
  };

  const handleEdit = (user: UserProfile) => {
    setEditTarget(user);
    setModalMode('edit');
  };

  const handleDelete = (id: string) => {
    removeUser(id);
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col">
      <header className="pt-12 pb-6 text-center px-4">
        <p className="text-4xl mb-3">📖</p>
        <h1 className="text-2xl font-bold text-gray-800">
          だれが<ruby>勉強<rt>べんきょう</rt></ruby>する？
        </h1>
        <p className="text-sm text-gray-500 mt-1">タップしてえらんでね</p>
      </header>

      <main className="flex-1 px-4 pb-8 max-w-lg mx-auto w-full">
        {users.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p>ユーザーを<ruby>追加<rt>ついか</rt></ruby>してね</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {users.map((user) => (
              <UserCard
                key={user.id}
                user={user}
                streak={streaks[user.id] ?? 0}
                onSelect={() => handleSelect(user)}
                onEdit={() => handleEdit(user)}
                onDelete={() => handleDelete(user.id)}
              />
            ))}
          </div>
        )}

        <button
          onClick={() => { setEditTarget(null); setModalMode('add'); }}
          className="mt-6 w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-gray-300 text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors font-medium"
        >
          <span className="text-xl">＋</span>
          <span>ユーザーを<ruby>追加<rt>ついか</rt></ruby>する</span>
        </button>
      </main>

      {modalMode && (
        <AddUserModal
          title={modalMode === 'edit' ? 'ユーザーをかえる' : 'あたらしいユーザー'}
          initial={editTarget ?? undefined}
          onSave={handleSave}
          onCancel={() => { setModalMode(null); setEditTarget(null); }}
        />
      )}
    </div>
  );
}
