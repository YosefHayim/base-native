import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CheckMark } from '../icons/check-mark'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { ChevronUpIcon } from '../icons/single/chevron-up-glyph'
import {
  PullBox,
  PullCue,
  PullMark,
  type PullToRefreshProps,
  PullWords,
} from './pull-to-refresh-parts'
import { Spinner } from './spinner'

export {
  type PullCues,
  type PullGesture,
  type PullStatus,
  pickPullPhase,
} from './pull-to-refresh-parts'

export function PullToRefresh({ style, ...settings }: PullToRefreshProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <PullBox
      {...settings}
      readyDistance={PULL_READY_DISTANCE}
      boxStyle={styles.clip}
      style={style}
      columnStyle={styles.column}
      openColumnStyle={styles.columnOpen}
      header={
        <PullCue style={styles.cue}>
          <PullMark
            pulling={
              <ChevronDownIcon color={design.foreground} width={ARROW_WIDTH} />
            }
            ready={
              <ChevronUpIcon color={design.foreground} width={ARROW_WIDTH} />
            }
            refreshing={<Spinner entrance="none" size="lg" />}
            done={<CheckMark />}
          />
          <PullWords
            quietStyle={styles.cueQuiet}
            armedStyle={styles.cueArmed}
          />
        </PullCue>
      }
    />
  )
}

// How far a finger pulls until a release refreshes, and how high the cue is.
const PULL_READY_DISTANCE = 64
const ARROW_WIDTH = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    clip: {
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    column: {
      marginTop: -PULL_READY_DISTANCE,
      width: '100%',
    },
    columnOpen: {
      marginTop: 0,
      width: '100%',
    },
    cue: {
      height: PULL_READY_DISTANCE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
    },
    cueQuiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    cueArmed: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
