import { StyleSheet } from 'react-native'
import { StepTray } from 'touchmade/step-tray'

import copy from '@/copy/step-tray.json'

export function StepTrayCardPicture() {
  return (
    <StepTray layout="page" steps={copy.sample.steps} style={styles.tray} />
  )
}

const styles = StyleSheet.create({
  tray: {
    width: 224,
    alignSelf: 'center',
  },
})
