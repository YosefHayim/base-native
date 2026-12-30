import { lazy, Suspense } from 'react'
import type { PressMovement } from 'touchmade/parts/press-movement'

import { SignInTry } from './sign-in-try'

export type BenchScreenName = 'signIn' | 'checkout' | 'call'

// The other two screens are scripts of their own, asked for when chosen.
const CheckoutTry = lazy(async function loadCheckout() {
  const { ExampleCheckout } = await import('@/docs/example-apps/shop-example')

  return { default: ExampleCheckout }
})

const CallTry = lazy(async function loadCall() {
  return { default: (await import('./call-try')).CallTry }
})

interface BenchScreenProps {
  screen: BenchScreenName
  movement: PressMovement
}

export function BenchScreen({ screen, movement }: BenchScreenProps) {
  if (screen == 'signIn') {
    return <SignInTry movement={movement} />
  }

  return (
    <Suspense fallback={null}>
      {screen == 'checkout' && <CheckoutTry />}
      {screen == 'call' && <CallTry />}
    </Suspense>
  )
}
