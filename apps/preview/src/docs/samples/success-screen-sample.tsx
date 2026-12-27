import { SuccessScreen } from 'base-native/success-screen'

import copy from '@/copy/success-screen.json'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function SuccessScreenSample() {
  return (
    <ScreenSample>
      <SuccessScreen
        facts={copy.booked.facts}
        line={copy.booked.line}
        title={copy.booked.title}
        onDone={exampleApp.opensAnotherScreen}
      />
    </ScreenSample>
  )
}
