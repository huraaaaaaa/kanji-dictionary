import { UserProfile, COLOR_CLASSES } from '@/types/users';

interface UserAvatarProps {
  user: UserProfile;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9 text-xl',
  md: 'w-12 h-12 text-2xl',
  lg: 'w-20 h-20 text-5xl',
};

export default function UserAvatar({ user, size = 'md', className = '' }: UserAvatarProps) {
  const colors = COLOR_CLASSES[user.color];
  return (
    <div
      className={`${SIZE_CLASSES[size]} ${colors.bg} rounded-full flex items-center justify-center select-none ${className}`}
      aria-label={user.name}
    >
      {user.avatar}
    </div>
  );
}
