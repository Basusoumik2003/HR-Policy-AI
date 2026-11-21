import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { UserRole } from '../types';

dayjs.extend(relativeTime);

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  return dayjs(dateStr).format('MMM D, YYYY');
}

export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '—';
  return dayjs(dateStr).format('MMM D, YYYY · h:mm A');
}

export function formatRelativeTime(dateStr: string): string {
  if (!dateStr) return '';
  return dayjs(dateStr).fromNow();
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function formatRoleLabel(role: UserRole): string {
  if (role === 'super_admin') return 'Super Admin';
  if (role === 'hr_admin') return 'HR Admin';
  return 'Employee';
}

export function formatDocStatus(status: string): string {
  return status
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
}
