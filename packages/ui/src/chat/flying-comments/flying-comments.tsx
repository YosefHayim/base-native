import { type ReactNode, useEffect, useReducer, useState } from 'react'
import {
  type LayoutChangeEvent,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import type { SomeWords } from '../../design/language'
import { useOwnValue } from '../../hooks/use-own-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { CommentIcon } from '../../icons/single/comment-glyph'
import { ListIcon } from '../../icons/single/list-glyph'
import { PauseIcon } from '../../icons/single/pause-glyph'
import { PlayIcon } from '../../icons/single/play-glyph'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { countFittingLanes, FlyingLine } from './flight'
import { createTraffic, type FlyingComment, followTraffic } from './traffic'
import { englishFlyingCommentsWords, type FlyingCommentsWords } from './words'

export type { FlyingComment }

interface FlyingCommentsProps {
  // The video or picture below the comments.
  children: ReactNode
  // All of them, with the newest at the end. Add one and it flies.
  comments: readonly FlyingComment[]
  paused?: boolean
  defaultPaused?: boolean
  onPausedChange?: (isPaused: boolean) => void
  // At most. A low picture has room for fewer.
  lanes?: number
  // In points per second.
  speed?: number
  // How many comments wait for a free lane when many arrive at once. The older
  // ones are then only in the list.
  waitingLimit?: number
  words?: SomeWords<FlyingCommentsWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FrameSize {
  width: number
  height: number
}

export function FlyingComments({
  children,
  comments,
  paused,
  defaultPaused = false,
  onPausedChange,
  lanes = 4,
  speed = 70,
  waitingLimit = 12,
  words: passedWords,
  style,
  entrance,
}: FlyingCommentsProps) {
  const styles = useStyles(createStyles)
  const words = useWords(
    'flyingComments',
    englishFlyingCommentsWords,
    passedWords,
  )
  const isMotionReduced = useReducedMotion()
  const [isPaused, changePaused] = useOwnValue(
    paused,
    defaultPaused,
    onPausedChange,
  )
  const [isListWanted, setIsListWanted] = useState(false)
  const [frame, setFrame] = useState<FrameSize | null>(null)

  const isList = isMotionReduced || isListWanted

  function togglePause() {
    changePaused(isPaused == false)
  }

  function toggleList() {
    setIsListWanted(isListWanted == false)
  }

  function measureFrame({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    setFrame({ width, height })
  }

  return (
    <Entrance preset={entrance} style={[styles.group, style]}>
      <View onLayout={measureFrame} style={styles.frame}>
        {children}

        {frame != null && frame.width > 0 && isList == false && (
          <FlyingLayer
            comments={comments}
            frame={frame}
            isPaused={isPaused}
            lanes={lanes}
            speed={speed}
            waitingLimit={waitingLimit}
          />
        )}
      </View>

      {isMotionReduced == false && (
        <View style={styles.controls}>
          {isList == false && isPaused && (
            <Button
              entrance="none"
              icon={<PlayIcon height={16} width={16} />}
              label={words.goOn}
              size="sm"
              variant="outline"
              onPress={togglePause}
            />
          )}
          {isList == false && isPaused == false && (
            <Button
              entrance="none"
              icon={<PauseIcon height={16} width={16} />}
              label={words.pause}
              size="sm"
              variant="outline"
              onPress={togglePause}
            />
          )}
          {isList == false && (
            <Button
              entrance="none"
              icon={<ListIcon height={16} width={16} />}
              label={words.showList}
              size="sm"
              variant="outline"
              onPress={toggleList}
            />
          )}
          {isList && (
            <Button
              entrance="none"
              icon={<CommentIcon height={16} width={16} />}
              label={words.showFlying}
              size="sm"
              variant="outline"
              onPress={toggleList}
            />
          )}
        </View>
      )}

      {isList && <CommentList comments={comments} words={words} />}
    </Entrance>
  )
}

interface FlyingLayerProps {
  comments: readonly FlyingComment[]
  frame: FrameSize
  isPaused: boolean
  lanes: number
  speed: number
  waitingLimit: number
}

// A screen reader hears nothing of it, because words that fly by would never
// let it finish. The same comments wait in the list.
function FlyingLayer({
  comments,
  frame,
  isPaused,
  lanes,
  speed,
  waitingLimit,
}: FlyingLayerProps) {
  const styles = useStyles(createStyles)
  const [traffic, sendTraffic] = useReducer(
    followTraffic,
    waitingLimit,
    createTraffic,
  )
  const laneCount = countFittingLanes(frame.height, lanes)

  useEffect(
    function openLanes() {
      sendTraffic({ kind: 'measured', laneCount })
    },
    [laneCount],
  )

  useEffect(
    function letNewCommentsFly() {
      sendTraffic({ kind: 'arrived', comments })
    },
    [comments],
  )

  return (
    <View
      accessibilityElementsHidden
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={styles.layer}
    >
      {traffic.flights.map(function drawFlight(flight) {
        return (
          <FlyingLine
            flight={flight}
            frameWidth={frame.width}
            isPaused={isPaused}
            key={flight.comment.id}
            speed={speed}
            onTraffic={sendTraffic}
          />
        )
      })}
    </View>
  )
}

interface CommentListProps {
  comments: readonly FlyingComment[]
  words: FlyingCommentsWords
}

// The newest stands first, so nobody has to scroll for it, and nothing moves by
// itself. New comments are not read out.
function CommentList({ comments, words }: CommentListProps) {
  const styles = useStyles(createStyles)
  const newestComments = comments.slice(-MOST_LISTED).reverse()

  if (newestComments.length == 0) {
    return (
      <View style={styles.list}>
        <Text style={styles.quietWords}>{words.noComments}</Text>
      </View>
    )
  }

  return (
    <ScrollView
      aria-label={words.comments}
      contentContainerStyle={styles.listContent}
      role="list"
      style={styles.list}
      tabIndex={0}
    >
      {newestComments.map(function drawComment({ id, name, text }) {
        return (
          <View key={id} role="listitem">
            {name != null && <Text style={styles.quietWords}>{name}</Text>}
            <Text style={styles.words}>{text}</Text>
          </View>
        )
      })}
    </ScrollView>
  )
}

const MOST_LISTED = 100

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      width: '100%',
      gap: design.dialogGap,
    },
    frame: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    controls: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
    list: {
      maxHeight: 220,
      borderWidth: 1,
      borderColor: design.border,
      ...drawInsideRing(design.radiusLarge),
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    listContent: {
      gap: 12,
      padding: 14,
    },
    words: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: Math.round(design.labelSize * 1.45),
    },
    quietWords: {
      color: design.mutedForeground,
      fontSize: 13,
    },
  })

  return styles
}

prepareStyles(createStyles)
