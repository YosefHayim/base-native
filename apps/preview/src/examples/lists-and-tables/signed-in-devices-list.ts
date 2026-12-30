import type { SignedInDevice } from 'touchmade/signed-in-devices'

import copy from '@/copy/signed-in-devices.json'

// Half past two in the afternoon, on a Tuesday.
export const devicesNow = new Date(2027, 0, 12, 14, 30)

export const phone: SignedInDevice = {
  ...copy.phone,
  id: 'phone',
  icon: 'mobile',
  lastActiveAt: devicesNow,
}

export const laptop: SignedInDevice = {
  ...copy.laptop,
  id: 'laptop',
  icon: 'laptop',
  lastActiveAt: new Date(2027, 0, 12, 14, 18),
}

export const tablet: SignedInDevice = {
  ...copy.tablet,
  id: 'tablet',
  icon: 'mobile',
  lastActiveAt: new Date(2027, 0, 11, 21, 5),
}

export const windowsComputer: SignedInDevice = {
  ...copy.windows,
  id: 'windows',
  icon: 'laptop',
  lastActiveAt: new Date(2026, 10, 3, 8, 40),
}

export const mysteryDevice: SignedInDevice = {
  ...copy.mystery,
  id: 'mystery',
  place: null,
  lastActiveAt: null,
}

export const longDevice: SignedInDevice = {
  ...copy.longOne,
  id: 'long',
  icon: 'laptop',
  lastActiveAt: new Date(2027, 0, 12, 9, 0),
}

export const hebrewPhone: SignedInDevice = {
  ...copy.hebrewPhone,
  id: 'phone',
  icon: 'mobile',
  lastActiveAt: devicesNow,
}

export const hebrewLaptop: SignedInDevice = {
  ...copy.hebrewLaptop,
  id: 'laptop',
  icon: 'laptop',
  lastActiveAt: new Date(2027, 0, 12, 14, 18),
}
