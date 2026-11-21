import { INITIAL_ROLE_PERMISSIONS, INITIAL_USERS } from '../mocks/users.mock';
import { RolePermissionsMatrix, UserProfile } from '../types';
import { readStorage, writeStorage } from './storage';

const USERS_KEY = 'org_users';
const PERMS_KEY = 'role_permissions';

export const userService = {
  getUsers(): UserProfile[] {
    return readStorage<UserProfile[]>(USERS_KEY, INITIAL_USERS);
  },

  saveUsers(users: UserProfile[]): UserProfile[] {
    writeStorage(USERS_KEY, users);
    return users;
  },

  getRolePermissions(): RolePermissionsMatrix {
    return readStorage<RolePermissionsMatrix>(PERMS_KEY, INITIAL_ROLE_PERMISSIONS);
  },

  saveRolePermissions(matrix: RolePermissionsMatrix): RolePermissionsMatrix {
    writeStorage(PERMS_KEY, matrix);
    return matrix;
  },
};
