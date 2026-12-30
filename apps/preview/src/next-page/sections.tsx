import { memo } from 'react'

import { Ending } from '@/front-page/ending'
import { Questions } from '@/front-page/questions'

import { AppPhones } from './app-phones'
import { AskAssistant } from './ask-assistant'
import { BookingTemplate } from './booking-template'
import { CoinWorkshop } from './coin-workshop'
import { GroupStage } from './group-stage'

export const Sections = memo(function Sections() {
  return (
    <div id="rows-below">
      <GroupStage />
      <CoinWorkshop />
      <AppPhones />
      <AskAssistant />
      <BookingTemplate />
      <Questions />
      <Ending />
    </div>
  )
})
