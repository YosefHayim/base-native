import { Typewriter } from 'touchmade/typewriter'

import copy from './words.json'

export function TypewriterCardPicture() {
  return <Typewriter loop lines={[copy.sampleLine]} />
}
