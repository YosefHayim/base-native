import { Countdown } from 'touchmade/countdown'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const countdownPlayground = createPlayground({
  control: Countdown,
  apiRows: copy.api,
  importsByPath: { 'touchmade/countdown': { Countdown } },
  start: <Countdown endsAt={new Date(2027, 6, 3)} />,
})
