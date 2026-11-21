import { DEMO_USERS } from '../mocks/users.mock';
import { UserProfile, UserRole } from '../types';
import { readStorage, writeStorage } from './storage';

const AUTH_KEY = 'active_role';

export const authService = {
  getCurrentRole(): UserRole {
    return readStorage<UserRole>(AUTH_KEY, 'employee');
  },

  setCurrentRole(role: UserRole): UserProfile {
    writeStorage(AUTH_KEY, role);
    return DEMO_USERS[role];
  },

  getUserForRole(role: UserRole): UserProfile {
    return DEMO_USERS[role];
  },

  loginMock(email: string, role: UserRole): UserProfile {
    writeStorage(AUTH_KEY, role);
    const base = DEMO_USERS[role];
    return {
      ...base,
      email: email.trim() || base.email,
    };
  },
};
