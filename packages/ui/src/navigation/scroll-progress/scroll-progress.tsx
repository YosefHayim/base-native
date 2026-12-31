import { StyleSheet } from 'react-native'
import { TOUCH_SIDE } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { ArrowUpIcon } from '../icons/single/arrow-up-glyph'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  RingListButton,
  type ScrollProgressPartProps,
  type ScrollProgressProps,
  SectionListButton,
  type SectionNow,
  SpokenProgressLine,
  useScrollProgressParts,
} from './scroll-progress-parts'
import { ScrollProgressRing } from './scroll-progress-ring'

export {
  ScrollProgressGroup,
  type ScrollProgressVariant,
  ScrollProgressView,
  ScrollSection,
} from './scroll-progress-parts'
export {
  type ScrollProgressTrack,
  useScrollProgress,
} from './scroll-progress-track'

export function ScrollProgress(settings: ScrollProgressProps) {
  const { variant = 'line', style, entrance } = settings
  const styles = useStyles(createStyles)
  const { track, words } = useScrollProgressParts(settings)

  if (variant == 'ring') {
    return (
      <Entrance preset={entrance} style={[styles.ring, style]}>
        <RingButton track={track} words={words} />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.line, style]}>
      <SpokenProgressLine track={track} words={words} />
      {variant == 'bar' && <SectionButton track={track} words={words} />}
    </Entrance>
  )
}

// The name of the section someone reads. Opens the list of all of them.
function SectionButton({ track, words }: ScrollProgressPartProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function showSection({ number, count, title }: SectionNow) {
    return (
      <>
        <Text numberOfLines={1} style={styles.sectionTitle}>
          {title}
        </Text>
        <Text style={styles.sectionCount}>{`${number}/${count}`}</Text>
        <ChevronDownIcon
          color={design.mutedForeground}
          height={16}
          width={16}
        />
      </>
    )
  }

  return (
    <SectionListButton
      track={track}
      words={words}
      style={styles.sectionButton}
      pressedStyle={styles.pressed}
      showContent={showSection}
    />
  )
}

// A ring that fills while someone reads, with the section's number in it.
function RingButton({ track, words }: ScrollProgressPartProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <RingListButton
      track={track}
      words={words}
      style={styles.ringButton}
      pressedStyle={styles.pressed}
      ring={<ScrollProgressRing track={track} />}
      topSign={<ArrowUpIcon color={design.foreground} height={18} width={18} />}
      showNumber={function showSectionNumber(number) {
        return (
          <Text allowFontScaling={false} style={styles.ringNumber}>
            {number}
          </Text>
        )
      }}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    line: {
      alignSelf: 'stretch',
    },
    ring: {
      alignSelf: 'flex-start',
    },
    sectionButton: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    sectionTitle: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    sectionCount: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
    },
    ringButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    ringNumber: {
      color: design.foreground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.6,
    },
  })

  return styles
}

prepareStyles(createStyles)
