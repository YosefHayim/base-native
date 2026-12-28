import type { ComponentType } from 'react'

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
import type { AppScreenId } from './screen-loaders'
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

type BuiltScreens = Readonly<Record<AppScreenId, ComponentType<AppScreenProps>>>

// Only the build reads this file, to draw the first pictures of the screens.
export const builtScreens: BuiltScreens = {
  welcome: Welcome,
  tour: Tour,
  'sign-up': SignUp,
  'email-code': EmailCode,
  notify: AllowNotifications,
  services: ChooseService,
  staff: ChooseStaff,
  time: ChooseTime,
  pay: ConfirmAndPay,
  booked: Booked,
  calendar: AddToCalendar,
  reminder: Reminder,
  'sign-in': SignIn,
  forgot: ForgotPassword,
  visit: YourVisit,
  move: MoveVisit,
  chat: Chat,
  offline: Offline,
  review: Review,
  profile: Profile,
  past: PastVisits,
  cards: Cards,
  settings: Settings,
  delete: DeleteAccount,
  diary: Diary,
  request: VisitRequest,
  week: Week,
  clients: Clients,
  client: ClientCard,
  inbox: Inbox,
  takings: Takings,
  prices: Prices,
  picture: PictureOfService,
  hours: OpeningHours,
  'days-off': DaysOff,
  team: Team,
}
