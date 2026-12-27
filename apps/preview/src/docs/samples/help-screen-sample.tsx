import { HelpScreen } from 'base-native/help-screen'

import copy from '@/copy/help-screen.json'

import { ScreenSample } from './screen-sample'

export function HelpScreenSample() {
  return (
    <ScreenSample>
      <HelpScreen questions={copy.questions} />
    </ScreenSample>
  )
}
