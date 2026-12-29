import React, { useState } from 'react';
import { getInitials } from '../../utils/formatters';

interface UserAvatarProps {
  name: string;
  photoURL?: string;
  color?: string;
  size?: number;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  photoURL,
  color = '#08482D',
  size = 36,
}) => {
  const [imgError, setImgError] = useState(false);

  if (photoURL && !imgError) {
    return (
      <img
        src={photoURL}
        alt={name}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        style={{ width: size, height: size }}
        className="rounded-full object-cover shrink-0 select-none border border-[#E3E9DD]"
      />
    );
  }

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
