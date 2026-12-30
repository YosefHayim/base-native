import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { MovingNumber } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import {
  type CountdownProps,
  CountdownRow,
  type CountdownSize,
  type CountdownVariant,
  type ShownCountdownPart,
} from './countdown-parts'

export {
  type CountdownPart,
  type CountdownSize,
  type CountdownVariant,
  readTickDelay,
  readTimeLeft,
  sayTimeLeft,
  splitTimeLeft,
} from './countdown-parts'
export {
  type CountdownUnit,
  type CountdownUnitWords,
  englishWords,
} from './countdown-words'

export function Countdown({
  variant = 'boxes',
  size = 'md',
  ...settings
}: CountdownProps) {
  const styles = useStyles(createStyles)

  function showPart(part: ShownCountdownPart) {
    switch (variant) {
      case 'boxes':
        return <CountdownBox key={part.unit} part={part} size={size} />

      case 'line':
        return <CountdownWord key={part.unit} part={part} size={size} />
    }
  }

  return (
    <CountdownRow
      {...settings}
      variant={variant}
      rowStyle={pickRowLook(variant, styles)}
      showPart={showPart}
    />
  )
}

interface CountdownPieceProps {
  part: ShownCountdownPart
  size: CountdownSize
}

// A figure with its word under it.
function CountdownBox({ part, size }: CountdownPieceProps) {
  const styles = useStyles(createStyles)
  const boxSize = pickBoxSize(size, styles)

  return (
    <View aria-hidden style={[styles.box, boxSize.box]}>
      <MovingNumber
        effect={part.numberEffect}
        style={[styles.figure, boxSize.figure]}
      >
        {part.figure}
      </MovingNumber>
      <Text numberOfLines={1} style={[styles.caption, boxSize.caption]}>
        {part.label}
      </Text>
    </View>
  )
}

// A figure with its letter right behind it, such as 02h.
function CountdownWord({ part, size }: CountdownPieceProps) {
  const styles = useStyles(createStyles)
  const wordSize = pickWordSize(size, styles)

  return (
    <View aria-hidden style={styles.word}>
      <MovingNumber
        effect={part.numberEffect}
        style={[styles.figure, wordSize]}
      >
        {part.figure}
      </MovingNumber>
      <Text style={[styles.suffix, wordSize]}>{part.label}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    boxes: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
    line: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.actionGap,
    },
    box: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    boxSmall: {
      minWidth: 58,
      paddingHorizontal: 4,
      paddingVertical: 8,
    },
    boxMedium: {
      minWidth: 68,
      paddingHorizontal: 8,
      paddingVertical: 12,
    },
    boxLarge: {
      minWidth: 88,
      paddingHorizontal: 12,
      paddingVertical: 18,
    },
    figure: {
      color: design.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    figureSmall: {
      fontSize: 20,
      lineHeight: 26,
    },
    figureMedium: {
      fontSize: 28,
      lineHeight: 34,
      letterSpacing: -0.4,
    },
    figureLarge: {
      fontSize: 42,
      lineHeight: 48,
      letterSpacing: -1,
    },
    caption: {
      color: design.mutedForeground,
    },
    captionSmall: {
      fontSize: 11,
      lineHeight: 14,
    },
    captionMedium: {
      fontSize: 12,
      lineHeight: 16,
    },
    captionLarge: {
      fontSize: 14,
      lineHeight: 20,
    },
    word: {
      flexDirection: 'row',
      gap: 1,
    },
    suffix: {
      color: design.mutedForeground,
    },
    wordSmall: {
      fontSize: 13,
      lineHeight: 18,
    },
    wordMedium: {
      fontSize: 16,
      lineHeight: 22,
    },
    wordLarge: {
      fontSize: 24,
      lineHeight: 32,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickRowLook(variant: CountdownVariant, styles: Styles) {
  switch (variant) {
    case 'boxes':
      return styles.boxes

    case 'line':
      return styles.line
  }
}

function pickBoxSize(size: CountdownSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return {
        box: styles.boxSmall,
        figure: styles.figureSmall,
        caption: styles.captionSmall,
      }

    case 'md':
      return {
        box: styles.boxMedium,
        figure: styles.figureMedium,
        caption: styles.captionMedium,
      }

    case 'lg':
      return {
        box: styles.boxLarge,
        figure: styles.figureLarge,
        caption: styles.captionLarge,
      }
  }
}

function pickWordSize(size: CountdownSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return styles.wordSmall

    case 'md':
      return styles.wordMedium

    case 'lg':
      return styles.wordLarge
  }
}

prepareStyles(createStyles)
