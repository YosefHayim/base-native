// Each part of the rows is a script of its own.
export const rowPartLoaders = {
  async Dial() {
    return (await import('@/examples/sliders/dial-showcase')).DialShowcase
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
    return (await import('@/examples/media/audio-player-showcase'))
      .AudioPlayerShowcase
  },
  async 'Confirm slider'() {
    return (await import('./brand-parts')).SlideToPay
  },
  async 'Profile screen'() {
    return (await import('./row-phones/profile-phone')).ProfilePhone
  },
  async 'Seat map'() {
    return (await import('@/examples/maps-and-places/seat-map-showcase'))
      .SeatMapShowcase
  },
  async 'Dashboard screen'() {
    return (await import('./row-phones/dashboard-phone')).DashboardPhone
  },
  async 'Candlestick chart'() {
    return (await import('@/examples/charts/candlestick-chart-showcase'))
      .CandlestickChartShowcase
  },
  async 'Unlock screen'() {
    return (await import('./row-phones/unlock-phone')).UnlockPhone
  },
  async 'Day ring'() {
    return (await import('@/examples/dates-and-times/day-ring-showcase'))
      .DayRingShowcase
  },
  async 'Kanban board'() {
    return (await import('@/examples/lists-and-tables/kanban-board-showcase'))
      .KanbanBoardShowcase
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
    return (await import('@/examples/ai/voice-orb-showcase')).VoiceOrbShowcase
  },
  async 'Settings screen'() {
    return (await import('./row-phones/settings-phone')).SettingsPhone
  },
  async 'Map stops'() {
    return (await import('@/examples/maps-and-places/map-stops-showcase'))
      .MapStopsShowcase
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
    return (await import('@/examples/play/savings-jar-showcase'))
      .SavingsJarShowcase
  },
}

export type RowPartName = keyof typeof rowPartLoaders
