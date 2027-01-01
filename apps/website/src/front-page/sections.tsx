import { memo } from 'react'
import { AppPhones } from './app-phones'
import { AskAssistant } from './ask-assistant'
import { CoinWorkshop } from './coin-workshop'
import { FirstComponent } from './first-component'
import { GroupStage } from './group-stage'
import { LifetimeAccess } from './lifetime-access'
import { Questions } from './questions'

export const Sections = memo(function Sections() {
  return (
    <div id="front-below">
      <GroupStage />
      <CoinWorkshop />
      <AppPhones />
      <AskAssistant />
      <LifetimeAccess />
      <Questions />
      <FirstComponent />
    </div>
  )
})
