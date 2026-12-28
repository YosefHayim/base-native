// Each part of the rows is a script of its own.
export const rowPartLoaders = {
  async Dial() {
    return (await import('@/pages/dial-showcase')).DialShowcase
  },
  async 'Checkout screen'() {
    return (await import('./row-phones/checkout-phone')).CheckoutPhone
  },
  async Chart() {
    return (await import('./wide-chart')).WideChart
  },
  async Avatar() {
    return (await import('./brand-parts')).People
  },
  async Switch() {
    return (await import('./brand-parts')).LargeSwitch
  },
  async Rating() {
    return (await import('./brand-parts')).Stars
  },
  async 'Call screen'() {
    return (await import('./row-phones/call-phone')).CallPhone
  },
  async Calendar() {
    return (await import('./stay-calendar')).StayCalendar
  },
  async 'Inbox screen'() {
    return (await import('./row-phones/inbox-phone')).InboxPhone
  },
  async 'Audio player'() {
    return (await import('@/pages/audio-player-showcase')).AudioPlayerShowcase
  },
  async 'Confirm slider'() {
    return (await import('./brand-parts')).SlideToPay
  },
  async 'Profile screen'() {
    return (await import('./row-phones/profile-phone')).ProfilePhone
  },
  async 'Seat map'() {
    return (await import('@/pages/seat-map-showcase')).SeatMapShowcase
  },
  async 'Dashboard screen'() {
    return (await import('./row-phones/dashboard-phone')).DashboardPhone
  },
  async 'Candlestick chart'() {
    return (await import('@/pages/candlestick-chart-showcase'))
      .CandlestickChartShowcase
  },
  async 'Unlock screen'() {
    return (await import('./row-phones/unlock-phone')).UnlockPhone
  },
  async 'Day ring'() {
    return (await import('@/pages/day-ring-showcase')).DayRingShowcase
  },
  async 'Kanban board'() {
    return (await import('@/pages/kanban-board-showcase')).KanbanBoardShowcase
  },
  async 'Paywall screen'() {
    return (await import('./row-phones/paywall-phone')).PaywallPhone
  },
  async Slider() {
    return (await import('./brand-parts')).LargeSlider
  },
  async 'Credit card'() {
    return (await import('./brand-parts')).BareCard
  },
  async 'Voice orb'() {
    return (await import('@/pages/voice-orb-showcase')).VoiceOrbShowcase
  },
  async 'Settings screen'() {
    return (await import('./row-phones/settings-phone')).SettingsPhone
  },
  async 'Map stops'() {
    return (await import('@/pages/map-stops-showcase')).MapStopsShowcase
  },
  async 'Order tracking screen'() {
    return (await import('./row-phones/order-tracking-phone'))
      .OrderTrackingPhone
  },
  async Item() {
    return (await import('@/home/team-piece')).TeamPiece
  },
  async 'One-time code'() {
    return (await import('./brand-parts')).SixDigits
  },
  async 'Savings jar'() {
    return (await import('@/pages/savings-jar-showcase')).SavingsJarShowcase
  },
}

export type RowPartName = keyof typeof rowPartLoaders
