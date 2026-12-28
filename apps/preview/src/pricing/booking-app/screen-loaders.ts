// The row shows a few of the screens at a time, so they come as they are needed.
export const screenLoaders = {
  async welcome() {
    return (await import('./start-screens')).Welcome
  },
  async tour() {
    return (await import('./start-screens')).Tour
  },
  async 'sign-up'() {
    return (await import('./start-screens')).SignUp
  },
  async 'email-code'() {
    return (await import('./start-screens')).EmailCode
  },
  async notify() {
    return (await import('./start-screens')).AllowNotifications
  },
  async services() {
    return (await import('./booking-screens')).ChooseService
  },
  async staff() {
    return (await import('./booking-screens')).ChooseStaff
  },
  async time() {
    return (await import('./booking-screens')).ChooseTime
  },
  async pay() {
    return (await import('./booking-screens')).ConfirmAndPay
  },
  async booked() {
    return (await import('./booking-screens')).Booked
  },
  async calendar() {
    return (await import('./booking-screens')).AddToCalendar
  },
  async reminder() {
    return (await import('./visit-screens')).Reminder
  },
  async 'sign-in'() {
    return (await import('./start-screens')).SignIn
  },
  async forgot() {
    return (await import('./start-screens')).ForgotPassword
  },
  async visit() {
    return (await import('./visit-screens')).YourVisit
  },
  async move() {
    return (await import('./visit-screens')).MoveVisit
  },
  async chat() {
    return (await import('./visit-screens')).Chat
  },
  async offline() {
    return (await import('./visit-screens')).Offline
  },
  async review() {
    return (await import('./visit-screens')).Review
  },
  async profile() {
    return (await import('./account-screens')).Profile
  },
  async past() {
    return (await import('./account-screens')).PastVisits
  },
  async cards() {
    return (await import('./account-screens')).Cards
  },
  async settings() {
    return (await import('./account-screens')).Settings
  },
  async delete() {
    return (await import('./account-screens')).DeleteAccount
  },
  async diary() {
    return (await import('./owner-screens')).Diary
  },
  async request() {
    return (await import('./owner-screens')).VisitRequest
  },
  async week() {
    return (await import('./owner-screens')).Week
  },
  async clients() {
    return (await import('./owner-screens')).Clients
  },
  async client() {
    return (await import('./business-screens')).ClientCard
  },
  async inbox() {
    return (await import('./owner-screens')).Inbox
  },
  async takings() {
    return (await import('./business-screens')).Takings
  },
  async prices() {
    return (await import('./business-screens')).Prices
  },
  async picture() {
    return (await import('./picture-screen')).PictureOfService
  },
  async hours() {
    return (await import('./business-screens')).OpeningHours
  },
  async 'days-off'() {
    return (await import('./business-screens')).DaysOff
  },
  async team() {
    return (await import('./business-screens')).Team
  },
}

export type AppScreenId = keyof typeof screenLoaders
