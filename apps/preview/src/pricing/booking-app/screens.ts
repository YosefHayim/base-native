import type { AppScreenId } from './screen-loaders'

export interface AppScreen {
  id: AppScreenId
  // The time and the signs are white, over a screen in the color.
  hasLightSigns?: boolean
}

// In the order in which a client meets them.
export const clientScreens: readonly AppScreen[] = [
  { id: 'welcome', hasLightSigns: true },
  { id: 'tour' },
  { id: 'sign-up' },
  { id: 'email-code' },
  { id: 'notify' },
  { id: 'services', hasLightSigns: true },
  { id: 'staff' },
  { id: 'time' },
  { id: 'pay' },
  { id: 'booked' },
  { id: 'calendar' },
  { id: 'reminder', hasLightSigns: true },
  { id: 'sign-in' },
  { id: 'forgot' },
  { id: 'visit' },
  { id: 'move' },
  { id: 'chat' },
  { id: 'offline' },
  { id: 'review' },
  { id: 'profile' },
  { id: 'past' },
  { id: 'cards' },
  { id: 'settings' },
  { id: 'delete' },
]

export const ownerScreens: readonly AppScreen[] = [
  { id: 'diary' },
  { id: 'request' },
  { id: 'week' },
  { id: 'clients' },
  { id: 'client' },
  { id: 'inbox' },
  { id: 'takings' },
  { id: 'prices' },
  { id: 'picture' },
  { id: 'hours' },
  { id: 'days-off' },
  { id: 'team' },
]

export const screenCount = clientScreens.length + ownerScreens.length

// A place in the row holds one phone, or the words where a side of the app
// begins.
export type RowPlace =
  | { kind: 'side'; side: 'client' | 'owner' }
  | {
      kind: 'screen'
      side: 'client' | 'owner'
      screen: AppScreen
      number: number
    }

export const rowPlaces: readonly RowPlace[] = [
  { kind: 'side', side: 'client' },
  ...clientScreens.map(function placeClientScreen(screen, place): RowPlace {
    return { kind: 'screen', side: 'client', screen, number: place + 1 }
  }),
  { kind: 'side', side: 'owner' },
  ...ownerScreens.map(function placeOwnerScreen(screen, place): RowPlace {
    const number = clientScreens.length + place + 1

    return { kind: 'screen', side: 'owner', screen, number }
  }),
]
