import { BackgroundPattern } from 'base-native/background-pattern'

import { FittedSample } from './sample-frame'

export function BackgroundPatternSample() {
  return (
    <FittedSample sampleHeight={120} sampleWidth={240}>
      <BackgroundPattern entrance="none" />
    </FittedSample>
  )
}

// The grid draws into this default box.
