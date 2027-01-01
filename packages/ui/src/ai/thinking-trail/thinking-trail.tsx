import { StyleSheet, useWindowDimensions, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { ChevronDownIcon } from '../../icons/single/chevron-down-glyph'
import { ShimmerText } from '../../motion/shimmer-text/shimmer-text'
import { Text } from '../../words-and-labels/text/text'
import {
  type ThinkingTrailProps,
  type ThinkingTrailState,
  TrailBox,
  TrailChevron,
  TrailHeadingGap,
  TrailPress,
  TrailSignRoom,
  TrailSteps,
  useThinkingTrail,
} from './parts'
import { readHeadingHeight } from './step'

export { readTrailProgress } from './parts'
export type { ThinkingStepKind, ThinkingStepState } from './sign'
export type { ThinkingStep } from './step'

export function ThinkingTrail({ style, ...settings }: ThinkingTrailProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const trail = useThinkingTrail(settings)

  return (
    <TrailBox style={[styles.frame, style]} trail={trail}>
      <View style={styles.headingPlace}>
        <TrailPress
          pressedStyle={styles.headingPressed}
          style={styles.heading}
          trail={trail}
        >
          <TrailSignRoom gap={STACK_GAP} trail={trail} />

          <TrailHeading trail={trail} />

          <TrailChevron trail={trail}>
            <ChevronDownIcon color={design.mutedForeground} width={14} />
          </TrailChevron>
        </TrailPress>
      </View>

      <TrailHeadingGap height={HEADING_GAP} trail={trail} />

      <TrailSteps trail={trail} />
    </TrailBox>
  )
}

interface TrailHeadingProps {
  trail: ThinkingTrailState
}

function TrailHeading({ trail }: TrailHeadingProps) {
  const styles = useStyles(createStyles)
  const { fontScale } = useWindowDimensions()
  const { steps, progress, isOpen, words } = trail
  const runningStep = steps.find(function isRunning(step) {
    return step.state == 'running'
  })

  if (progress != 'working') {
    return (
      <Text
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        style={styles.headingWords}
      >
        {trail.doneHeading}
      </Text>
    )
  }

  if (runningStep == null) {
    return <ShimmerText size="sm">{words.working}</ShimmerText>
  }

  // The open trail already shows the light on the running step itself.
  if (isOpen) {
    return (
      <Text numberOfLines={1} style={styles.headingWords}>
        {words.working}
      </Text>
    )
  }

  const oneLine = { height: styles.headingWords.lineHeight * fontScale }

  return (
    <View style={[styles.headingLight, oneLine]}>
      <ShimmerText size="sm">{runningStep.title}</ShimmerText>
    </View>
  )
}

const STACK_GAP = 6
const HEADING_GAP = 8

// Room between the words and the ring that shows keyboard focus.
const HEADING_EDGE = 6

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    headingPlace: {
      alignItems: 'flex-start',
      marginHorizontal: -HEADING_EDGE,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      maxWidth: '100%',
      minHeight: readHeadingHeight(design),
      paddingHorizontal: HEADING_EDGE,
      borderRadius: design.radiusMedium,
    },
    headingPressed: {
      opacity: 0.6,
    },
    headingWords: {
      flexShrink: 1,
      marginEnd: 4,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize * 1.5,
    },
    // The light cannot shorten its words, so a second line is cut off.
    headingLight: {
      flexShrink: 1,
      marginEnd: 4,
      overflow: 'hidden',
    },
  })

  return styles
}

prepareStyles(createStyles)
