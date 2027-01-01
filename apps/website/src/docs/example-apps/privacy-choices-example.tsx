import { useState } from 'react'
import type { ScreenAnswer } from 'touchmade/parts/use-screen-send'
import {
  PrivacyChoicesScreen,
  type PrivacyPurpose,
} from 'touchmade/privacy-choices-screen'

import copy from '@/components/screens/privacy-choices-screen/words.json'

import { exampleApp } from './example-app'

interface PrivacyChoicesExampleProps {
  // Somebody who chose before and comes back.
  cameBack?: boolean
  status?: 'ready' | 'offline'
  onSave?: (acceptedIds: string[]) => ScreenAnswer | Promise<ScreenAnswer>
}

const { orders, signIn, visits, ideas, ads } = copy.purposes

export const exampleNecessaryPurposes: PrivacyPurpose[] = [
  { id: 'orders', ...orders },
  { id: 'sign-in', ...signIn },
]

export const examplePurposes: PrivacyPurpose[] = [
  { id: 'visits', ...visits },
  { id: 'ideas', ...ideas },
  { id: 'ads', ...ads },
  ...exampleNecessaryPurposes,
]

export function PrivacyChoicesExample({
  cameBack = false,
  status = 'ready',
  onSave = exampleApp.saysYes,
}: PrivacyChoicesExampleProps) {
  // Done leaves the screen in an app. Here it opens the screen again.
  const [round, setRound] = useState(0)
  let earlierChoice = {}

  if (cameBack) {
    earlierChoice = { savedIds: ['visits'], savedOn: new Date(copy.savedOn) }
  }

  return (
    <PrivacyChoicesScreen
      {...earlierChoice}
      key={round}
      purposes={examplePurposes}
      status={status}
      onDone={function openAgain() {
        setRound(round + 1)
      }}
      onPolicy={exampleApp.opensAnotherScreen}
      onSave={onSave}
    />
  )
}
