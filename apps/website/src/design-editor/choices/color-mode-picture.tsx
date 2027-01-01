import { Animated, StyleSheet, View } from 'react-native'
import type { ColorMode, Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'

import type { PictureMoment } from './choice-tile'
import { useReplay } from './use-replay'

interface ColorModePictureProps extends PictureMoment {
  colorMode: ColorMode
}

const DAY = '#ffffff'
const NIGHT = '#101013'

// The sun turns, and the moon swings into its place.
export function ColorModePicture({
  colorMode,
  playCount,
}: ColorModePictureProps) {
  const styles = useStyles(createStyles)
  const progress = useReplay(playCount, 800)

  const sunTurn = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['-90deg', '0deg'],
  })
  const moonTurn = progress.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: ['-50deg', '12deg', '0deg'],
  })

  const sun = (
    <Animated.View style={{ transform: [{ rotate: sunTurn }] }}>
      <Icon color={NIGHT} name="sun" width={14} />
    </Animated.View>
  )
  const moon = (
    <Animated.View style={{ transform: [{ rotate: moonTurn }] }}>
      <Icon color={DAY} name="moon" width={14} />
    </Animated.View>
  )

  switch (colorMode) {
    case 'light':
      return <View style={[styles.sky, styles.day]}>{sun}</View>

    case 'dark':
      return <View style={[styles.sky, styles.night]}>{moon}</View>

    case 'system':
      return (
        <View style={[styles.sky, styles.bothSkies]}>
          <View style={[styles.halfSky, styles.day]}>{sun}</View>
          <View style={[styles.halfSky, styles.night]}>{moon}</View>
        </View>
      )
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    sky: {
      width: 38,
      height: 23,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 7,
    },
    bothSkies: {
      width: 46,
    },
    halfSky: {
      flex: 1,
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    day: {
      backgroundColor: DAY,
    },
    night: {
      backgroundColor: NIGHT,
    },
  })

  return styles
}

prepareStyles(createStyles)
