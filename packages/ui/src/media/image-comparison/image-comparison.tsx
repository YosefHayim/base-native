import { type DimensionValue, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { scrollsUpAndDown } from '../device/web-touches'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  ComparisonFrame,
  type ImageComparisonProps,
} from './image-comparison-parts'

export {
  dragHandle,
  keepInRange,
  readKeyedPercent,
  readTappedPercent,
} from './image-comparison-parts'

interface CornerLabelProps {
  label: string | undefined
  corner: 'start' | 'end'
}

export function ImageComparison(settings: ImageComparisonProps) {
  const {
    before,
    after,
    beforeLabel,
    afterLabel,
    disabled = false,
    style,
    entrance,
  } = settings
  const styles = useStyles(createStyles)

  function showPictures(percent: number) {
    return (
      <>
        <View style={styles.still}>
          {after}
          <CornerLabel corner="end" label={afterLabel} />
        </View>

        <View style={[styles.uncovered, { width: `${percent}%` }]}>
          <View style={[styles.fullWidth, { width: readFullWidth(percent) }]}>
            {before}
            <CornerLabel corner="start" label={beforeLabel} />
          </View>
        </View>

        <View style={[styles.divider, { start: `${percent}%` }]}>
          <View style={styles.handle}>
            <HandleArrows />
          </View>
        </View>
      </>
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.root, style]}>
      <ComparisonFrame
        {...settings}
        frameStyle={[styles.frame, disabled && styles.frameDisabled]}
        renderPictures={showPictures}
      />
    </Entrance>
  )
}

function CornerLabel({ label, corner }: CornerLabelProps) {
  const styles = useStyles(createStyles)

  if (label == null) {
    return null
  }

  return (
    <View style={[styles.label, pickCornerLook(corner, styles)]}>
      <Text numberOfLines={1} style={styles.labelWords}>
        {label}
      </Text>
    </View>
  )
}

function HandleArrows() {
  const design = useDesign()

  return (
    <Svg height={20} viewBox="0 0 20 20" width={20}>
      <Path
        d="M7.5 6 L3.5 10 L7.5 14 M12.5 6 L16.5 10 L12.5 14"
        fill="none"
        stroke={design.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
      />
    </Svg>
  )
}

const HANDLE_SIDE = 40
const DIVIDER_WIDTH = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      width: '100%',
    },
    frame: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    frameDisabled: {
      cursor: 'auto',
      opacity: design.disabledOpacity,
    },
    still: {
      width: '100%',
      pointerEvents: 'none',
    },
    uncovered: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    fullWidth: {
      height: '100%',
    },
    divider: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: DIVIDER_WIDTH,
      marginStart: -DIVIDER_WIDTH / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.background,
      pointerEvents: 'none',
    },
    handle: {
      width: HANDLE_SIDE,
      height: HANDLE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: HANDLE_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    label: {
      position: 'absolute',
      bottom: 12,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    labelAtStart: {
      start: 12,
    },
    labelAtEnd: {
      end: 12,
    },
    labelWords: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickCornerLook(corner: 'start' | 'end', styles: Styles) {
  switch (corner) {
    case 'start':
      return styles.labelAtStart

    case 'end':
      return styles.labelAtEnd
  }
}

// The part that shows "before" gets narrower, but what is in it must not. Its
// width is written as a share of that narrow part: half open is 200%.
function readFullWidth(percent: number): DimensionValue {
  if (percent == 0) {
    return '100%'
  }

  return `${(100 / percent) * 100}%`
}

prepareStyles(createStyles)
