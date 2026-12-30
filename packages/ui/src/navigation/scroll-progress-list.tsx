import type { RefObject } from 'react'
import { Animated, StyleSheet, View, type ViewInstance } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRowHeight } from '../hooks/use-row-height'
import { Icon } from '../icons/icon'
import { FloatingPanel } from '../overlays/floating-panel'
import { describePanelLooks } from '../overlays/panel-looks'
import { PanelRow } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'
import {
  type ScrollProgressTrack,
  useReadingNow,
} from './scroll-progress-track'
import type { ScrollProgressWords } from './scroll-progress-words'

interface ScrollProgressListProps {
  track: ScrollProgressTrack
  words: ScrollProgressWords
  buttonRef: RefObject<ViewInstance | null>
  isOpen: boolean
  onClose: () => void
}

// All sections, with the same line as above the text, only standing up.
export function ScrollProgressList({
  track,
  words,
  buttonRef,
  isOpen,
  onClose,
}: ScrollProgressListProps) {
  const design = useDesign()
  const panel = useStyles(describePanelLooks)
  const styles = useStyles(createStyles)
  const rowHeight = useRowHeight()
  const isMotionReduced = useReducedMotion()
  const { sections, sectionId, wayBackShare } = useReadingNow(track)
  const pieceHeight = rowHeight - PIECE_GAP

  return (
    <FloatingPanel
      align="end"
      anchorRef={buttonRef}
      canShrink
      isOpen={isOpen}
      keys="menu"
      label={words.sections}
      leastWidth={LEAST_WIDTH}
      mostWidth={MOST_WIDTH}
      role="menu"
      scrolls
      style={panel.rows}
      onClose={onClose}
    >
      {wayBackShare != null && (
        <>
          <PanelRow
            role="menuitem"
            onPress={function goBack() {
              onClose()
              track.jumpBack(isMotionReduced == false)
            }}
          >
            <View style={styles.sign}>
              <Icon
                color={design.foreground}
                height={16}
                name="undo"
                width={16}
              />
            </View>
            <Text style={[panel.words, styles.words]}>{words.wayBack}</Text>
          </PanelRow>
          <View style={styles.border} />
        </>
      )}

      {sections.map(function showSection({ id, title, from, to }) {
        const isCurrent = id == sectionId
        const translateY = track.share.interpolate({
          inputRange: [from, Math.max(to, from + 0.0001)],
          outputRange: [-pieceHeight, 0],
          extrapolate: 'clamp',
        })

        return (
          <PanelRow
            isChosen={isCurrent}
            key={id}
            role="menuitemradio"
            onPress={function jumpToSection() {
              onClose()
              track.jumpTo(id, isMotionReduced == false)
            }}
          >
            <View style={styles.sign}>
              <View style={[styles.piece, { height: pieceHeight }]}>
                <Animated.View
                  style={[styles.read, { transform: [{ translateY }] }]}
                />
              </View>
            </View>
            <Text
              numberOfLines={2}
              style={[
                panel.words,
                styles.words,
                isCurrent && styles.currentWords,
              ]}
            >
              {title}
            </Text>
          </PanelRow>
        )
      })}
    </FloatingPanel>
  )
}

const LEAST_WIDTH = 232
const MOST_WIDTH = 320
const PIECE_GAP = 3

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    sign: {
      width: 16,
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'center',
    },
    // As high as its row, so the pieces make one line.
    piece: {
      position: 'absolute',
      width: 3,
      overflow: 'hidden',
      borderRadius: 1.5,
      backgroundColor: design.border,
    },
    read: {
      width: '100%',
      height: '100%',
      backgroundColor: design.primaryInk,
    },
    words: {
      flex: 1,
      lineHeight: 20,
    },
    currentWords: {
      fontWeight: '600',
    },
    border: {
      height: 1,
      marginVertical: design.captionGap,
      backgroundColor: design.border,
    },
  })

  return styles
}

prepareStyles(createStyles)
