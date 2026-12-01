'use client';

import { useCallback } from 'react';
import { UserColor, UserProfile } from '@/types/users';
import { createUser, updateUser, deleteUser } from '@/lib/userStorage';
import { useUserContext } from '@/context/UserContext';

export function useUsers() {
  const { users, activeUser, setActiveUser, refreshUsers, mounted } = useUserContext();

  const addUser = useCallback(
    (name: string, avatar: string, color: UserColor): UserProfile => {
      const user = createUser(name, avatar, color);
      refreshUsers();
      return user;
    },
    [refreshUsers]
  );

  const editUser = useCallback(
    (id: string, updates: Partial<Pick<UserProfile, 'name' | 'avatar' | 'color'>>) => {
      updateUser(id, updates);
      refreshUsers();
    },
    [refreshUsers]
  );

  const removeUser = useCallback(
    (id: string) => {
      deleteUser(id);
      if (activeUser?.id === id) setActiveUser(null);
      refreshUsers();
    },
    [activeUser, setActiveUser, refreshUsers]
  );

  const switchUser = useCallback(
    (id: string) => {
      setActiveUser(id);
    },
    [setActiveUser]
  );

  return { users, activeUser, addUser, editUser, removeUser, switchUser, mounted };
}
