import { Typewriter } from 'touchmade/typewriter'

import copy from '@/copy/typewriter.json'

export function TypewriterSample() {
  return <Typewriter loop lines={[copy.sampleLine]} />
}
