import type { Guests } from 'touchmade/guest-picker'

export const family: Guests = { adults: 2, childAges: [4], rooms: 1 }

export const fiveGuests: Guests = { adults: 3, childAges: [6, 9], rooms: 2 }

export const missingAge: Guests = { adults: 2, childAges: [4, null], rooms: 1 }

export const alone: Guests = { adults: 1, childAges: [], rooms: 1 }

export const couple: Guests = { adults: 2, childAges: [], rooms: 1 }
