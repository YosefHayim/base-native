import type { SavedAddress } from 'touchmade/address-book'

import copy from '@/copy/address-book.json'

export const home: SavedAddress = { ...copy.home, id: 'home' }

export const office: SavedAddress = { ...copy.office, id: 'office' }

export const parents: SavedAddress = { ...copy.parents, id: 'parents' }

export const cabin: SavedAddress = { ...copy.cabin, id: 'cabin' }

export const longAddress: SavedAddress = { ...copy.longOne, id: 'long' }

export const hebrewHome: SavedAddress = { ...copy.hebrewHome, id: 'home' }
