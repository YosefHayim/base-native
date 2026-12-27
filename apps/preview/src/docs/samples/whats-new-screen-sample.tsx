import { ExampleNews } from '@/pages/whats-new-screen-preview'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function WhatsNewScreenSample() {
  return (
    <ScreenSample>
      <ExampleNews onOpenPlace={exampleApp.opensAnotherScreen} />
    </ScreenSample>
  )
}
