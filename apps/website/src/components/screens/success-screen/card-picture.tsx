import { SuccessScreen } from 'touchmade/success-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import copy from './words.json'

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
