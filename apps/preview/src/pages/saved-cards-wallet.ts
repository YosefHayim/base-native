import type { SavedCard } from 'base-native/saved-cards'

import copy from '@/copy/saved-cards.json'

export const walletDay = new Date(2027, 2, 9)

export const dailyCard: SavedCard = {
  ...copy.daily,
  id: 'daily',
  expiryMonth: 8,
  expiryYear: 2029,
  color: '#1f3b5b',
}

export const workCard: SavedCard = {
  ...copy.work,
  id: 'work',
  expiryMonth: 4,
  expiryYear: 2027,
  color: '#b4532f',
}

export const oldCard: SavedCard = {
  ...copy.old,
  id: 'old',
  expiryMonth: 1,
  expiryYear: 2027,
  color: '#4c6a57',
}

export const freshCard: SavedCard = {
  ...copy.fresh,
  id: 'fresh',
  expiryMonth: 2,
  expiryYear: 2031,
  color: '#5a4a78',
}
