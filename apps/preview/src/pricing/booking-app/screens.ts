import type { ComponentType } from 'react'
import type words from '@/copy/pricing.json'
import {
  Cards,
  DeleteAccount,
  PastVisits,
  Profile,
  Settings,
} from './account-screens'
import {
  AddToCalendar,
  Booked,
  ChooseService,
  ChooseStaff,
  ChooseTime,
  ConfirmAndPay,
} from './booking-screens'
import {
  ClientCard,
  DaysOff,
  OpeningHours,
  Prices,
  Takings,
  Team,
} from './business-screens'
import { Clients, Diary, Inbox, VisitRequest, Week } from './owner-screens'
import { PictureOfService } from './picture-screen'
import {
  AllowNotifications,
  EmailCode,
  ForgotPassword,
  SignIn,
  SignUp,
  Tour,
  Welcome,
} from './start-screens'
import type { AppScreenProps } from './story'
import {
  Chat,
  MoveVisit,
  Offline,
  Reminder,
  Review,
  YourVisit,
} from './visit-screens'

export interface AppScreen {
  id: keyof typeof words.names
  Screen: ComponentType<AppScreenProps>
  // The time and the signs are white, over a screen in the color.
  hasLightSigns?: boolean
}

// In the order in which a client meets them.
export const clientScreens: readonly AppScreen[] = [
  { id: 'welcome', Screen: Welcome, hasLightSigns: true },
  { id: 'tour', Screen: Tour },
  { id: 'sign-up', Screen: SignUp },
  { id: 'email-code', Screen: EmailCode },
  { id: 'notify', Screen: AllowNotifications },
  { id: 'services', Screen: ChooseService, hasLightSigns: true },
  { id: 'staff', Screen: ChooseStaff },
  { id: 'time', Screen: ChooseTime },
  { id: 'pay', Screen: ConfirmAndPay },
  { id: 'booked', Screen: Booked },
  { id: 'calendar', Screen: AddToCalendar },
  { id: 'reminder', Screen: Reminder, hasLightSigns: true },
  { id: 'sign-in', Screen: SignIn },
  { id: 'forgot', Screen: ForgotPassword },
  { id: 'visit', Screen: YourVisit },
  { id: 'move', Screen: MoveVisit },
  { id: 'chat', Screen: Chat },
  { id: 'offline', Screen: Offline },
  { id: 'review', Screen: Review },
  { id: 'profile', Screen: Profile },
  { id: 'past', Screen: PastVisits },
  { id: 'cards', Screen: Cards },
  { id: 'settings', Screen: Settings },
  { id: 'delete', Screen: DeleteAccount },
]

export const ownerScreens: readonly AppScreen[] = [
  { id: 'diary', Screen: Diary },
  { id: 'request', Screen: VisitRequest },
  { id: 'week', Screen: Week },
  { id: 'clients', Screen: Clients },
  { id: 'client', Screen: ClientCard },
  { id: 'inbox', Screen: Inbox },
  { id: 'takings', Screen: Takings },
  { id: 'prices', Screen: Prices },
  { id: 'picture', Screen: PictureOfService },
  { id: 'hours', Screen: OpeningHours },
  { id: 'days-off', Screen: DaysOff },
  { id: 'team', Screen: Team },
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
