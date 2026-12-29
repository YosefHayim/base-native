import type { ReactNode } from 'react'
import { LateCardPicture } from '@/docs/card-pictures/late-card-picture'

import { PhoneStage } from '@/docs/stages/phone-stage'
import { PlayedScreen, type ScreenStep } from '@/docs/stages/played-screen'
import en from '@/en.json'
import { ExampleBoard, ExampleCase, ExampleGroup } from './example-case'

interface ScreenStatesProps {
  children: ReactNode
}

interface ScreenStateProps {
  name: string
  // One short line under the name: what the app answered.
  line: string
  // What a person does to get there. None shows the screen as it opens.
  steps?: readonly ScreenStep[]
  isFull?: boolean
  hasLightSigns?: boolean
  children: ReactNode
}

const SMALL_PHONE_WIDTH = 232
const NO_STEPS: readonly ScreenStep[] = []

// The moments of one screen beside each other, each on a smaller phone.
export function ScreenStates({ children }: ScreenStatesProps) {
  return (
    <ExampleBoard>
      <ExampleGroup note={en.screenStatesNote} title={en.screenStatesTitle}>
        {children}
      </ExampleGroup>
    </ExampleBoard>
  )
}

export function ScreenState({
  name,
  line,
  steps = NO_STEPS,
  isFull = false,
  hasLightSigns = false,
  children,
}: ScreenStateProps) {
  return (
    <ExampleCase line={line} name={name} span="half">
      <PhoneStage
        device="iphone"
        hasLightSigns={hasLightSigns}
        isFull={isFull}
        width={SMALL_PHONE_WIDTH}
      >
        <LateCardPicture>
          <PlayedScreen steps={steps}>{children}</PlayedScreen>
        </LateCardPicture>
      </PhoneStage>
    </ExampleCase>
  )
}
