import { StyleSheet } from 'react-native'
import { StepTray } from 'touchmade/step-tray'

import copy from '@/copy/step-tray.json'

export function StepTraySample() {
  return <StepTray layout="page" steps={copy.sample.steps} style={looks.tray} />
}

const looks = StyleSheet.create({
  tray: {
    width: 224,
    alignSelf: 'center',
  },
})
