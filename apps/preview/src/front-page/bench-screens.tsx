import { lazy, Suspense, useEffect } from 'react'
import type { PressMovement } from 'touchmade/parts/press-movement'

import { waitUntilIdle } from '@/docs/window/wait-until-idle'

import { SignInTry } from './sign-in-try'
import words from './words.json'

const { bench } = words

const CallTry = lazy(async function loadCall() {
  const part = await import('./call-try')

  return { default: part.CallTry }
})

// Only seen after somebody pays, and it brings every illustration of the kit.
async function loadSuccessScreen() {
  const part = await import('touchmade/success-screen')

  return { default: part.SuccessScreen }
}

const SuccessScreen = lazy(loadSuccessScreen)

interface BenchScreensProps {
  isPaid: boolean
  // The value of the pressed tab below the phone.
  chosenTab: string
  // How the button on the first screen answers a press.
  movement: PressMovement
  onSignIn: () => void
}

// What the phone on the bench shows. The login is seen at once, so it answers
// together with the controls around the phone. The other screens come later.
export function BenchScreens({
  isPaid,
  chosenTab,
  movement,
  onSignIn,
}: BenchScreensProps) {
  // Once the page rests, so the phone isn't empty when somebody pays.
  useEffect(function loadPaidScreen() {
    return waitUntilIdle(function loadAhead() {
      loadSuccessScreen().catch(function leaveToTheScreen() {})
    })
  }, [])

  if (isPaid) {
    return (
      <Suspense fallback={null}>
        <SuccessScreen
          line={bench.paidLine}
          onDone={onSignIn}
          title={bench.paidTitle}
        />
      </Suspense>
    )
  }

  if (chosenTab == 'call') {
    return (
      <Suspense fallback={null}>
        <CallTry onClose={onSignIn} />
      </Suspense>
    )
  }

  return <SignInTry movement={movement} />
}
