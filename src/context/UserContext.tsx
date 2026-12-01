'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile } from '@/types/users';
import { getUsers, getActiveUserId, setActiveUserId, migrateIfNeeded } from '@/lib/userStorage';

interface UserContextValue {
  users: UserProfile[];
  activeUser: UserProfile | null;
  setActiveUser: (id: string | null) => void;
  refreshUsers: () => void;
  mounted: boolean;
}

const UserContext = createContext<UserContextValue>({
  users: [],
  activeUser: null,
  setActiveUser: () => {},
  refreshUsers: () => {},
  mounted: false,
});

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [activeUserId, setActiveUserIdState] = useState<string | null>(null);

  useEffect(() => {
    migrateIfNeeded();
    setUsers(getUsers());
    setActiveUserIdState(getActiveUserId());
    setMounted(true);
  }, []);

  const refreshUsers = () => {
    setUsers(getUsers());
    setActiveUserIdState(getActiveUserId());
  };

  const setActiveUser = (id: string | null) => {
    setActiveUserId(id);
    setActiveUserIdState(id);
  };

  const activeUser = users.find((u) => u.id === activeUserId) ?? null;

  return (
    <UserContext.Provider value={{ users, activeUser, setActiveUser, refreshUsers, mounted }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUserContext() {
  return useContext(UserContext);
}
