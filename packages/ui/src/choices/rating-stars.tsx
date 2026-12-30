import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  type RatingSize,
  RatingStarsBox,
  type RatingStarsProps,
} from './rating-stars-parts'

export type { RatingSize } from './rating-stars-parts'

export function RatingStars({
  color,
  size = 'md',
  ...settings
}: RatingStarsProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const side = readStarSide(size)

  return (
    <RatingStarsBox
      {...settings}
      color={color ?? design.foreground}
      starSide={side}
      inputGap={side * INPUT_GAP_SHARE}
      rowStyle={styles.row}
      inputStyle={[styles.input, settings.disabled && styles.disabled]}
    />
  )
}

// Fingers need more room between the stars than eyes do.
const INPUT_GAP_SHARE = 0.25

function readStarSide(size: RatingSize): number {
  switch (size) {
    case 'sm':
      return 12

    case 'md':
      return 16

    case 'lg':
      return 20

    case 'xl':
      return 24
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // The stars that only show a rating.
    row: {
      gap: 2,
    },
    // The stars a person can rate with.
    input: {
      height: design.controlHeight,
      borderRadius: design.radiusMedium,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
