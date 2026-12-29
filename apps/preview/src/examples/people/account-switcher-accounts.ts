import type { SwitcherAccount } from 'touchmade/account-switcher'

import copy from '@/copy/account-switcher.json'

export const personal: SwitcherAccount = {
  ...copy.personal,
  id: 'personal',
  unreadCount: 2,
}

export const studio: SwitcherAccount = {
  ...copy.studio,
  id: 'studio',
  kind: 'workspace',
  unreadCount: 3,
}

export const club: SwitcherAccount = {
  ...copy.club,
  id: 'club',
  kind: 'workspace',
}

// The same person with another email.
export const work: SwitcherAccount = { ...copy.work, id: 'work' }

export const longAccount: SwitcherAccount = {
  ...copy.longOne,
  id: 'long',
  kind: 'workspace',
  unreadCount: 1250,
}

export const hebrewPersonal: SwitcherAccount = {
  ...copy.hebrewPersonal,
  id: 'personal',
}

export const hebrewStudio: SwitcherAccount = {
  ...copy.hebrewStudio,
  id: 'studio',
  kind: 'workspace',
  unreadCount: 3,
}
