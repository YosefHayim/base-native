import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  LivePillBody,
  LivePillDescription,
  LivePillDetails,
  LivePillFrame,
  LivePillHeader,
  type LivePillMeasures,
  LivePillPress,
  type LivePillProps,
  LivePillStart,
  LivePillTitle,
  LivePillTrailing,
  LivePillWords,
} from './live-pill-frame'
import { CARD_SHIFT, WORDS_GAP } from './live-pill-moves'

export function LivePill(pill: LivePillProps) {
  const styles = useStyles(createStyles)

  return (
    <LivePillFrame
      pill={pill}
      measures={MEASURES}
      style={styles.frame}
      shellStyle={styles.shell}
    >
      <LivePillPress style={styles.pressArea} />

      <LivePillBody style={styles.pill}>
        <LivePillHeader style={styles.header}>
          <LivePillStart
            style={[styles.start, pill.leading == null && styles.plainStart]}
          >
            {pill.leading}
          </LivePillStart>

          <LivePillWords style={styles.words}>
            <LivePillTitle textStyle={styles.title} />
            <LivePillDescription textStyle={styles.description} />
          </LivePillWords>

          <LivePillTrailing style={styles.trailing} />
        </LivePillHeader>

        <LivePillDetails style={styles.details}>
          {pill.children}
        </LivePillDetails>

        <View pointerEvents="none" style={styles.rim} />
      </LivePillBody>
    </LivePillFrame>
  )
}

const MEASURES: LivePillMeasures = {
  widestCard: 360,
  plainEdge: 16,
  markEdge: 10,
}
const CARD_EDGE = MEASURES.markEdge + CARD_SHIFT

function createStyles(design: Design) {
  // Larger than half of the closed height, so the closed pill is a capsule and
  // the open one a card, with one corner all the way between them.
  const corner = design.radiusExtraLarge + 12

  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      alignItems: 'center',
    },
    shell: {
      maxWidth: '100%',
      borderRadius: corner,
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    // It lies under the pill, whose header lets presses through.
    pressArea: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: corner,
      borderCurve: 'continuous',
    },
    pill: {
      overflow: 'hidden',
      borderRadius: corner,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
    },
    // A lighter edge, so the pill keeps its shape on a dark screen.
    rim: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderWidth: 1,
      borderColor: design.viewerControl,
      borderRadius: corner,
      borderCurve: 'continuous',
    },
    header: {
      height: design.controlHeightLarge,
      flexDirection: 'row',
      alignItems: 'center',
    },
    start: {
      paddingStart: MEASURES.markEdge,
      paddingEnd: 8,
    },
    plainStart: {
      paddingStart: MEASURES.plainEdge,
      paddingEnd: 0,
    },
    words: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: WORDS_GAP,
    },
    title: {
      color: design.viewerInk,
      fontSize: 15,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 20,
    },
    description: {
      color: design.viewerInk,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.1,
      lineHeight: 20,
    },
    trailing: {
      paddingHorizontal: MEASURES.markEdge,
    },
    details: {
      paddingHorizontal: CARD_EDGE,
      paddingBottom: CARD_EDGE,
    },
  })

  return styles
}

prepareStyles(createStyles)
