import React from 'react';
import { getInitials } from '../../utils/formatters';

interface UserAvatarProps {
  name: string;
  color?: string;
  size?: number;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  color = '#08482D',
  size = 36,
}) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        fontSize: Math.max(11, Math.round(size * 0.36)),
      }}
      className="rounded-full text-white font-semibold inline-flex items-center justify-center shrink-0 select-none tracking-tight"
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
};
