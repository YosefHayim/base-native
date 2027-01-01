import { StyleSheet } from 'react-native'
import { SunPath } from 'touchmade/sun-path'

import copy from '@/copy/sun-path.json'

export function SunPathCardPicture() {
  return (
    <SunPath
      draggable={false}
      label={copy.showcaseLabel}
      size="sm"
      style={styles.sky}
      sunrise={371}
      sunset={1265}
      value={1200}
    />
  )
}

const styles = StyleSheet.create({
  sky: {
    width: 200,
    alignSelf: 'center',
  },
})
