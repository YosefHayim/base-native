// The phone shows one screen at a time, so they come as they are needed.
export const screenLoaders = {
  async services() {
    return (await import('./booking-screens')).ChooseService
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
}
