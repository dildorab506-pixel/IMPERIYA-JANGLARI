import React from 'react';
import { User } from 'lucide-react';

interface ProfileAvatarProps {
  avatar?: string;
  name?: string;
  className?: string;
  iconClassName?: string;
}

export const isImageAvatar = (avatar?: string): boolean => {
  if (!avatar) return false;
  return (
    avatar.startsWith('data:image/') ||
    avatar.startsWith('http://') ||
    avatar.startsWith('https://') ||
    avatar.startsWith('/assets/')
  );
};

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  avatar,
  name = 'Player',
  className = 'w-11 h-11 rounded-lg',
  iconClassName = 'w-6 h-6 text-slate-300',
}) => {
  if (isImageAvatar(avatar)) {
    return (
      <div className={`overflow-hidden bg-slate-800 flex items-center justify-center shrink-0 ${className}`}>
        <img
          src={avatar}
          alt={name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
      </div>
    );
  }

  if (!avatar || avatar === 'default') {
    return (
      <div
        className={`overflow-hidden bg-gradient-to-b from-slate-700 to-slate-800 flex items-center justify-center shrink-0 ${className}`}
      >
        <User className={iconClassName} />
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden bg-slate-800 flex items-center justify-center text-xl shrink-0 ${className}`}
    >
      <span>{avatar}</span>
    </div>
  );
};
