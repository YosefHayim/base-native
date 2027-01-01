import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'

import { exampleApp } from '@/docs/example-apps/example-app'
import { ExampleNews } from '@/examples/screens/whats-new-screen-examples'

export function WhatsNewScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <ExampleNews onOpenPlace={exampleApp.opensAnotherScreen} />
    </ScreenCardPicture>
  )
}
