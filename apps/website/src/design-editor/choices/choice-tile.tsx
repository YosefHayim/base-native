import { type ReactNode, type Ref, useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

import { docsColors } from '@/docs/theme/docs-colors'

import { usePlayCount } from './use-play-count'

export interface PictureMoment {
  // How often the picture has played.
  playCount: number
  isPlaying: boolean
}

export interface PaintedPictureProps extends PictureMoment {
  // The chosen color, so the pictures wear it too.
  paint: string
}

interface ChoiceTileProps {
  name: string
  isChosen: boolean
  drawPicture: (moment: PictureMoment) => ReactNode
  onChoose: () => void
  ref: Ref<ViewInstance>
}

export function ChoiceTile({
  name,
  isChosen,
  drawPicture,
  onChoose,
  ref,
}: ChoiceTileProps) {
  const styles = useStyles(createStyles)
  const [isUnderMouse, setIsUnderMouse] = useState(false)
  const { playCount, isPlaying, playOnce } = usePlayCount(isUnderMouse)

  function handleHoverIn() {
    setIsUnderMouse(true)
    playOnce()
  }

  function handleHoverOut() {
    setIsUnderMouse(false)
  }

  function handlePress() {
    playOnce()
    onChoose()
  }

  // The arrow keys walk between the tiles, so Tab stops at only one of them.
  let tabIndex: 0 | -1 = -1

  if (isChosen) {
    tabIndex = 0
  }

  return (
    <Pressable
      accessibilityLabel={name}
      accessibilityRole="radio"
      aria-checked={isChosen}
      ref={ref}
      style={[
        styles.tile,
        isUnderMouse && styles.pointedTile,
        isChosen && styles.chosenTile,
      ]}
      tabIndex={tabIndex}
      onFocus={playOnce}
      onHoverIn={handleHoverIn}
      onHoverOut={handleHoverOut}
      onPress={handlePress}
    >
      <View pointerEvents="none" style={styles.picture}>
        {drawPicture({ playCount, isPlaying })}
      </View>
      <Text
        numberOfLines={1}
        style={[styles.name, isChosen && styles.chosenName]}
      >
        {name}
      </Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    tile: {
      height: 52,
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 5,
      paddingBottom: 6,
      borderRadius: 10,
      borderCurve: 'continuous',
      outlineOffset: -2,
    },
    pointedTile: {
      backgroundColor: docsColors.fill,
    },
    chosenTile: {
      backgroundColor: design.background,
      boxShadow: `inset 0 0 0 1.5px ${design.foreground}`,
    },
    picture: {
      height: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    name: {
      color: design.mutedForeground,
      fontSize: 11,
      lineHeight: 13,
      fontWeight: '500',
      letterSpacing: -0.1,
    },
    chosenName: {
      color: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
