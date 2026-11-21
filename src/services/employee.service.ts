import { INITIAL_NOTIFICATIONS } from '../mocks/admin.mock';
import { AppNotification, SupportedLanguage, UserProfile } from '../types';
import { readStorage, writeStorage } from './storage';

const NOTIF_KEY = 'notifications';
const PROFILE_PREFS_KEY = 'employee_profile_prefs';

export const employeeService = {
  getNotifications(): AppNotification[] {
    return readStorage<AppNotification[]>(NOTIF_KEY, INITIAL_NOTIFICATIONS);
  },

  saveNotifications(items: AppNotification[]): AppNotification[] {
    writeStorage(NOTIF_KEY, items);
    return items;
  },

  getProfileOverrides(): Partial<UserProfile> {
    return readStorage<Partial<UserProfile>>(PROFILE_PREFS_KEY, {});
  },

  saveProfileOverrides(prefs: {
    preferredLanguage?: SupportedLanguage;
    phoneExtension?: string;
    emailNotifications?: boolean;
    policyDigest?: boolean;
  }): Partial<UserProfile> {
    const merged = { ...this.getProfileOverrides(), ...prefs };
    writeStorage(PROFILE_PREFS_KEY, merged);
    return merged;
  },
};
