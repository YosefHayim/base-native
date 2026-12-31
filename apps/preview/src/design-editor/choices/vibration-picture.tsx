import { Animated, StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'

import type { EditorVibration } from '../settings'
import type { PictureMoment } from './choice-tile'
import { useReplay } from './use-replay'

interface VibrationPictureProps extends PictureMoment {
  vibration: EditorVibration
}

// A phone that shakes, with the waves beside it.
export function VibrationPicture({
  vibration,
  playCount,
}: VibrationPictureProps) {
  const styles = useStyles(createStyles)
  const progress = useReplay(playCount, 620)

  if (vibration == 'off') {
    return <Icon name="mobile" width={22} />
  }

  const rotate = progress.interpolate({
    inputRange: [0, 0.15, 0.35, 0.55, 0.75, 1],
    outputRange: ['0deg', '-13deg', '12deg', '-9deg', '5deg', '0deg'],
  })
  const scaleY = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.6, 1.2, 1],
  })
  const waveLook = [styles.wave, { transform: [{ scaleY }] }]

  return (
    <View style={styles.shakingPhone}>
      <Animated.View style={waveLook} />
      <Animated.View style={{ transform: [{ rotate }] }}>
        <Icon name="mobile" width={22} />
      </Animated.View>
      <Animated.View style={waveLook} />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    shakingPhone: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 1,
    },
    wave: {
      width: 2,
      height: 9,
      borderRadius: 1,
      backgroundColor: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
