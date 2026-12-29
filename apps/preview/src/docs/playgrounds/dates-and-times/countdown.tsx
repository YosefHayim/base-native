import { Countdown } from 'touchmade/countdown'

import copy from '@/copy/countdown.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const countdownPlayground = createPlayground({
  control: Countdown,
  apiRows: copy.api,
  importsByPath: { 'touchmade/countdown': { Countdown } },
  start: <Countdown endsAt={new Date(2027, 6, 3)} />,
})
