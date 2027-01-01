import { StyleSheet } from 'react-native'
import { RadioTuner } from 'touchmade/radio-tuner'

import copy from '@/copy/radio-tuner.json'

export function RadioTunerCardPicture() {
  return (
    <RadioTuner
      defaultValue="lumen"
      label={copy.showcaseLabel}
      max={106}
      min={86}
      options={copy.showcaseStations}
      step={0.1}
      style={styles.tuner}
      unitLabel={copy.showcaseUnit}
    />
  )
}

const styles = StyleSheet.create({
  tuner: {
    width: 220,
    alignSelf: 'center',
  },
})
