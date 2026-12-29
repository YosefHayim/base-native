import { Typewriter } from 'touchmade/typewriter'

import copy from '@/copy/typewriter.json'

export function TypewriterCardPicture() {
  return <Typewriter loop lines={[copy.sampleLine]} />
}
