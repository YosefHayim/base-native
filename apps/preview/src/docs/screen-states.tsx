import type { ReactNode } from 'react'

import en from '@/en.json'

import { PhoneStage } from './phone-stage'
import { PlayedScreen, type ScreenStep } from './played-screen'
import { SampleBoard, SampleCase, SampleGroup } from './sample-case'
import { LateSample } from './samples/late-sample'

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
    <SampleBoard>
      <SampleGroup note={en.screenStatesNote} title={en.screenStatesTitle}>
        {children}
      </SampleGroup>
    </SampleBoard>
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
    <SampleCase line={line} name={name} span="half">
      <PhoneStage
        device="iphone"
        hasLightSigns={hasLightSigns}
        isFull={isFull}
        width={SMALL_PHONE_WIDTH}
      >
        <LateSample>
          <PlayedScreen steps={steps}>{children}</PlayedScreen>
        </LateSample>
      </PhoneStage>
    </SampleCase>
  )
}
