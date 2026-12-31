import type { ScreenAnswer } from 'touchmade/parts/use-screen-send'
import type { PaywallPlan } from 'touchmade/paywall-screen'

interface Offer {
  title: string
  line: string
  benefits: string[]
  plans: PaywallPlan[]
  defaultPlanId: string
}

// A sample offer. Ask the store of the phone for the real prices here.
export async function loadOffer(): Promise<Offer> {
  return {
    title: 'Get more out of it',
    line: 'Stop whenever you like.',
    benefits: ['Every screen', 'On all your devices', 'Help within a day'],
    plans: [
      { id: 'year', name: 'Yearly', price: '$48', period: 'year' },
      { id: 'month', name: 'Monthly', price: '$6', period: 'month' },
    ],
    defaultPlanId: 'year',
  }
}

// A sample that charges nobody. Open the sheet of the store here. Give back
// nothing when it worked, or the problem to show on the screen.
export async function subscribe(_planId: string): Promise<ScreenAnswer> {}

export async function restorePurchase(): Promise<ScreenAnswer> {
  return { message: 'There is nothing to restore in this sample.' }
}
