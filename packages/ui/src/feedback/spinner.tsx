import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { SpinnerStatus, TurningArc } from './spinner-parts'

export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl'

interface SpinnerProps {
  size?: SpinnerSize
  // Shown beside the arc, and said by a screen reader.
  label?: string | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Spinner({
  size = 'md',
  label = null,
  style,
  entrance,
}: SpinnerProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  const arc = (
    <TurningArc
      color={design.foreground}
      side={readSpinnerSide(size)}
      strokeWidth={LINE_WIDTH}
      trackColor={design.border}
    />
  )

  if (label == null) {
    return (
      <Entrance preset={entrance} style={[pickSpinnerBox(size), style]}>
        <SpinnerStatus label={label}>{arc}</SpinnerStatus>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <SpinnerStatus label={label} style={[styles.beside, style]}>
        {arc}
        <Text style={styles.label}>{label}</Text>
      </SpinnerStatus>
    </Entrance>
  )
}

const SPINNER_SMALL_SIZE = 12
const SPINNER_DEFAULT_SIZE = 16
const SPINNER_LARGE_SIZE = 24
const SPINNER_EXTRA_LARGE_SIZE = 32
const LINE_WIDTH = 2

export function readSpinnerSide(size: SpinnerSize): number {
  switch (size) {
    case 'sm':
      return SPINNER_SMALL_SIZE

    case 'md':
      return SPINNER_DEFAULT_SIZE

    case 'lg':
      return SPINNER_LARGE_SIZE

    case 'xl':
      return SPINNER_EXTRA_LARGE_SIZE
  }
}

export function pickSpinnerBox(size: SpinnerSize): ViewStyle {
  const side = readSpinnerSide(size)

  return {
    width: side,
    height: side,
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    beside: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexDirection: 'row',
      gap: design.actionGap,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
