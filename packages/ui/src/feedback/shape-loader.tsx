import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import type { LoaderShape } from './shape-loader-outlines'
import { ShapeBox, type ShapeLoaderProps } from './shape-loader-parts'

export type { LoaderShape } from './shape-loader-outlines'
export type { ShapeLoaderSize } from './shape-loader-parts'

export function ShapeLoader({
  shapes = USUAL_SHAPES,
  size = 'md',
  color,
  ...settings
}: ShapeLoaderProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <ShapeBox
      {...settings}
      shapes={shapes}
      side={SIDES[size]}
      color={color ?? design.primary}
      checkColor={design.primaryForeground}
      rowStyle={styles.beside}
      labelStyle={styles.label}
    />
  )
}

// The shapes it goes through, in this order.
const USUAL_SHAPES: readonly LoaderShape[] = [
  'flower',
  'square',
  'sun',
  'triangle',
  'pill',
  'circle',
]

const SIDES = { sm: 24, md: 44, lg: 80 }

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    beside: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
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
