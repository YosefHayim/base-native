import { memo } from 'react'

import { OwnCode } from '@/front-page/own-code'
import { Questions } from '@/front-page/questions'
import { ReadyScreens } from '@/front-page/ready-screens'

import { AskAssistant } from './ask-assistant'
import { FirstComponent } from './first-component'
import { GroupStage } from './group-stage'
import { LifetimeAccess } from './lifetime-access'

export const Sections = memo(function Sections() {
  return (
    <div id="rows-below">
      <GroupStage />
      <OwnCode />
      <ReadyScreens />
      <AskAssistant />
      <LifetimeAccess />
      <Questions />
      <FirstComponent />
    </div>
  )
})
