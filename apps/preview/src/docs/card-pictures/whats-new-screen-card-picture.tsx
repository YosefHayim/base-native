import { ExampleNews } from '@/pages/whats-new-screen-examples'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

export function WhatsNewScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <ExampleNews onOpenPlace={exampleApp.opensAnotherScreen} />
    </ScreenCardPicture>
  )
}
