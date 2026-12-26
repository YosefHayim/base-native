import { Countdown } from 'base-native/countdown'

import copy from '@/copy/countdown.json'

import { createPlayground } from '../playground-section/playground'

export const countdownPlayground = createPlayground({
  control: Countdown,
  apiRows: copy.api,
  importsByPath: { 'base-native/countdown': { Countdown } },
  start: <Countdown endsAt={new Date(2027, 6, 3)} />,
})
