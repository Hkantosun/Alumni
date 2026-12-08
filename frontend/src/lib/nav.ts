import type { Role } from './types'

export interface NavItem {
  key: string
  label: string
  href: string
}

/**
 * Mirrors getNavItemsForUser in backend/src/views/mintlifyTheme.js, plus Mesajlar for
 * signed-in users (the server-rendered pages reach it from the header bell and profile menu).
 */
export function navFor(role: Role | string | undefined, userId?: number | null): NavItem[] {
  const r = String(role ?? 'guest').toLowerCase()
  const home = { key: 'home', label: 'Ana Sayfa', href: '/home' }
  const users = { key: 'users', label: 'Topluluk', href: '/users' }
  const departments = { key: 'departments', label: 'Bölümler', href: '/departments' }
  const jobs = { key: 'job-postings', label: 'İlanlar', href: '/job-postings' }
  const announcements = { key: 'announcements', label: 'Duyurular', href: '/announcements' }
  const messages = { key: 'messages', label: 'Mesajlar', href: '/mesajlar' }

  switch (r) {
    case 'student':
      return [
        home, users, departments, jobs,
        { key: 'applications', label: 'Başvurularım', href: userId ? `/users/${userId}/applications` : '/applications' },
        announcements, messages,
      ]
    case 'alumni':
      return [
        home, users, departments, jobs,
        { key: 'my-jobs', label: 'İlanlarım', href: userId ? `/users/${userId}/job-postings` : '/job-postings' },
        announcements, messages,
      ]
    case 'academic_staff':
      return [home, users, departments, jobs, { key: 'applications', label: 'Başvurular', href: '/applications' }, announcements, messages]
    case 'admin':
      return [
        home, users, departments, jobs,
        { key: 'applications', label: 'Başvurular', href: '/applications' },
        announcements, messages,
        { key: 'admin', label: 'Admin Paneli', href: '/admin' },
      ]
    default:
      return [home, departments, jobs, announcements, { key: 'about', label: 'Hakkında', href: '/about' }]
  }
}

export const LOGOUT_URL = '/logout'
