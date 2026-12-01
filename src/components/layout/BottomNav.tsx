'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUserContext } from '@/context/UserContext';
import { COLOR_CLASSES } from '@/types/users';

const NAV_ITEMS: { href: string; ariaLabel: string; label: React.ReactNode; icon: React.ReactNode }[] = [
  {
    href: '/study',
    ariaLabel: '学習',
    label: <><ruby>学習<rt>がくしゅう</rt></ruby></>,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ),
  },
  {
    href: '/dictionary',
    ariaLabel: '辞典',
    label: <><ruby>辞<rt>じ</rt></ruby><ruby>典<rt>てん</rt></ruby></>,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
  },
  {
    href: '/test',
    ariaLabel: 'テスト',
    label: 'テスト',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    href: '/mypage',
    ariaLabel: 'マイページ',
    label: 'マイページ',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { activeUser } = useUserContext();

  const avatarColors = activeUser ? COLOR_CLASSES[activeUser.color] : null;

  return (
    <>
      {/* Mobile: bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-10 bg-white border-t border-gray-200">
        <div className="flex">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex-1 flex flex-col items-center justify-center py-2 gap-1 min-h-[56px] transition-colors ${
                  isActive ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
                aria-label={item.ariaLabel}
              >
                {item.icon}
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Tablet/iPad: left sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 z-10 w-20 flex-col items-center bg-white border-r border-gray-200 pt-4 pb-6 gap-2">
        {/* User avatar */}
        <Link
          href="/users"
          className="mb-2 flex flex-col items-center gap-1 group"
          aria-label="ユーザー切り替え"
        >
          {activeUser && avatarColors ? (
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${avatarColors.bg} ring-2 ring-transparent group-hover:ring-blue-300 transition-all`}>
              {activeUser.avatar}
            </div>
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
              👤
            </div>
          )}
          <span className="text-[10px] text-gray-400 leading-tight text-center max-w-[60px] truncate">
            {activeUser?.name ?? 'ユーザー'}
          </span>
        </Link>

        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`w-16 flex flex-col items-center justify-center py-3 gap-1.5 rounded-xl transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
              aria-label={item.ariaLabel}
            >
              {item.icon}
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
