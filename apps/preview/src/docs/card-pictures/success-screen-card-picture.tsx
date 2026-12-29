import { SuccessScreen } from 'touchmade/success-screen'

import copy from '@/copy/success-screen.json'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

export function SuccessScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <SuccessScreen
        facts={copy.booked.facts}
        line={copy.booked.line}
        title={copy.booked.title}
        onDone={exampleApp.opensAnotherScreen}
      />
    </ScreenCardPicture>
  )
}
