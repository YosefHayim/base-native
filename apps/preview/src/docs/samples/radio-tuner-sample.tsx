import { RadioTuner } from 'base-native/radio-tuner'
import { StyleSheet } from 'react-native'

import copy from '@/copy/radio-tuner.json'

export function RadioTunerSample() {
  return (
    <RadioTuner
      defaultValue="lumen"
      label={copy.showcaseLabel}
      max={106}
      min={86}
      options={copy.showcaseStations}
      step={0.1}
      style={looks.tuner}
      unitLabel={copy.showcaseUnit}
    />
  )
}

const looks = StyleSheet.create({
  tuner: {
    width: 220,
    alignSelf: 'center',
  },
})
