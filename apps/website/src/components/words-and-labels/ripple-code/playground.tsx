import { RippleCode } from 'touchmade/ripple-code'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const rippleCodePlayground = createPlayground({
  control: RippleCode,
  apiRows: copy.api,
  importsByPath: { 'touchmade/ripple-code': { RippleCode } },
  start: (
    <RippleCode label={copy.showcase.label} size="lg" text={copy.sample} />
  ),
})
