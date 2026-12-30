import { memo } from 'react'

import { Ending } from '@/front-page/ending'
import { OwnCode } from '@/front-page/own-code'
import { Questions } from '@/front-page/questions'
import { ReadyScreens } from '@/front-page/ready-screens'

import { AskAssistant } from './ask-assistant'
import { BookingTemplate } from './booking-template'
import { GroupStage } from './group-stage'

export const Sections = memo(function Sections() {
  return (
    <div id="rows-below">
      <GroupStage />
      <OwnCode />
      <ReadyScreens />
      <AskAssistant />
      <BookingTemplate />
      <Questions />
      <Ending />
    </div>
  )
})
