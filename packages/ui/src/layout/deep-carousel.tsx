import { Pressable, StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { Text } from '../words-and-labels/text'
import {
  DeepCarouselBox,
  type DeepCarouselControlsProps,
  type DeepCarouselProps,
} from './deep-carousel-parts'

export { DeepCarouselCard } from './deep-carousel-card'

export function DeepCarousel(settings: DeepCarouselProps) {
  const styles = useStyles(createStyles)

  return (
    <DeepCarouselBox
      {...settings}
      Controls={Controls}
      carouselStyle={styles.carousel}
      frameStyle={styles.frame}
      unseenStyle={styles.unseen}
    />
  )
}

// Under the cards: back, where you are, on.
function Controls({
  previousWords,
  nextWords,
  position,
  isFirst,
  isLast,
  isRightToLeft,
  onKeyDown,
  onBack,
  onForward,
}: DeepCarouselControlsProps) {
  const styles = useStyles(createStyles)

  return (
    <View onKeyDown={onKeyDown} style={styles.controls}>
      <TurnButton
        isAtEnd={isFirst}
        label={previousWords}
        pointsLeft={isRightToLeft == false}
        onPress={onBack}
      />
      <Text style={styles.position}>{position}</Text>
      <TurnButton
        isAtEnd={isLast}
        label={nextWords}
        pointsLeft={isRightToLeft}
        onPress={onForward}
      />
    </View>
  )
}

interface TurnButtonProps {
  label: string
  pointsLeft: boolean
  isAtEnd: boolean
  onPress: () => void
}

// At the end the button keeps the focus, so the arrow keys still go back.
function TurnButton({ label, pointsLeft, isAtEnd, onPress }: TurnButtonProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={isAtEnd}
      onPress={onPress}
      style={[styles.button, isAtEnd && styles.buttonAtEnd]}
    >
      {pointsLeft && <ChevronLeftIcon width={CHEVRON_SIZE} />}
      {pointsLeft == false && <ChevronRightIcon width={CHEVRON_SIZE} />}
    </Pressable>
  )
}

const CHEVRON_SIZE = 18
const BUTTON_SIZE = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    carousel: {
      width: '100%',
      gap: design.dialogGap,
    },
    // Where the cards stand.
    frame: {
      width: '100%',
    },
    // Until the width is known.
    unseen: {
      opacity: 0,
    },
    controls: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
    },
    position: {
      minWidth: 64,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    button: {
      width: BUTTON_SIZE,
      height: BUTTON_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: BUTTON_SIZE / 2,
      backgroundColor: design.background,
    },
    buttonAtEnd: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
