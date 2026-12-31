import { useId } from 'react'
import { Animated, Image, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { pickImportance } from '../../device/screen-reader-reach'
import { AvatarDrawing } from '../../people/avatar/drawing'
import { Text } from '../../words-and-labels/text/text'
import type { Story, StorySlide } from './rules'

export interface CardTurn {
  // Counted in stories: 1.5 lies halfway between the second and the third.
  position: Animated.Value
  width: number
  isRightToLeft: boolean
  isFlat: boolean
}

interface StoryFaceProps {
  story: Story
  slide: StorySlide
  place: number
  turn: CardTurn
  // Without them the face is only a neighbor that shows while the card turns.
  progress?: Animated.Value | undefined
  wordsOpacity?: Animated.Value
  onReady?: (() => void) | undefined
  // How far down the clock and the camera reach into the card.
  topRoom?: number
}

interface StoryLinesProps {
  story: Story
  slide: StorySlide
  progress?: Animated.Value | undefined
  isRightToLeft: boolean
}

interface SlideLineProps {
  isBefore: boolean
  isShown: boolean
  progress?: Animated.Value | undefined
  isRightToLeft: boolean
}

interface StoryAvatarProps {
  story: Story
}

interface SlidePictureProps {
  slide: StorySlide
  onReady?: (() => void) | undefined
}

interface ShadeProps {
  edge: 'top' | 'bottom'
}

export function StoryFace({
  story,
  slide,
  place,
  turn,
  progress,
  wordsOpacity,
  onReady,
  topRoom = 0,
}: StoryFaceProps) {
  const styles = useStyles(createStyles)
  const isNeighbor = progress == null
  const turnLook = describeTurn(turn, place)
  const darkness = turn.position.interpolate({
    inputRange: [place - 1, place, place + 1],
    outputRange: [TURNED_DARKNESS, 0, TURNED_DARKNESS],
    extrapolate: 'clamp',
  })

  return (
    <Animated.View
      aria-hidden={isNeighbor}
      importantForAccessibility={pickImportance(isNeighbor)}
      style={[styles.face, turnLook]}
    >
      <SlidePicture onReady={onReady} slide={slide} />

      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.words,
          wordsOpacity != null && { opacity: wordsOpacity },
        ]}
      >
        <View style={[styles.top, { paddingTop: EDGE_DISTANCE + topRoom }]}>
          <Shade edge="top" />

          <StoryLines
            isRightToLeft={turn.isRightToLeft}
            progress={progress}
            slide={slide}
            story={story}
          />

          <View style={styles.heading}>
            <View style={styles.avatar}>
              <StoryAvatar story={story} />
            </View>

            <Text numberOfLines={1} style={styles.name}>
              {story.name}
            </Text>

            <Text numberOfLines={1} style={styles.note}>
              {story.note}
            </Text>
          </View>
        </View>

        {slide.caption != null && (
          <View pointerEvents="none" style={styles.bottom}>
            <Shade edge="bottom" />
            <Text style={styles.caption}>{slide.caption}</Text>
          </View>
        )}
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[styles.darkness, { opacity: darkness }]}
      />
    </Animated.View>
  )
}

// About how wide it is in a ring. Only the number of details depends on it.
const STORY_AVATAR_SIZE = 56

export function StoryAvatar({ story }: StoryAvatarProps) {
  if (story.avatar != null) {
    return story.avatar
  }

  return (
    <AvatarDrawing
      blinks={false}
      family="people"
      person={story.person}
      personName={story.name}
      size={STORY_AVATAR_SIZE}
    />
  )
}

function StoryLines({
  story,
  slide,
  progress,
  isRightToLeft,
}: StoryLinesProps) {
  const styles = useStyles(createStyles)
  const shownPlace = story.slides.indexOf(slide)

  return (
    <View pointerEvents="none" style={styles.lines}>
      {story.slides.map(function showLine(lineSlide, linePlace) {
        return (
          <SlideLine
            isBefore={linePlace < shownPlace}
            isRightToLeft={isRightToLeft}
            isShown={linePlace == shownPlace}
            key={lineSlide.id}
            progress={progress}
          />
        )
      })}
    </View>
  )
}

function SlideLine({
  isBefore,
  isShown,
  progress,
  isRightToLeft,
}: SlideLineProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.line}>
      {isBefore && <View style={styles.lineInk} />}

      {isShown && progress != null && (
        <Animated.View
          style={[
            styles.lineInk,
            isRightToLeft && styles.lineInkFromRight,
            { transform: [{ scaleX: progress }] },
          ]}
        />
      )}
    </View>
  )
}

function SlidePicture({ slide, onReady }: SlidePictureProps) {
  const styles = useStyles(createStyles)

  if (slide.source != null) {
    return (
      <Image
        accessibilityLabel={slide.label}
        onError={onReady}
        onLoad={onReady}
        resizeMode="cover"
        source={slide.source}
        style={styles.picture}
      />
    )
  }

  return <View style={styles.picture}>{slide.content}</View>
}

// Words stay readable on a bright picture.
function Shade({ edge }: ShadeProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const gradientId = useId()

  return (
    <View
      style={[
        styles.shade,
        edge == 'top' && styles.shadeAtTop,
        edge == 'bottom' && styles.shadeAtBottom,
      ]}
    >
      <Svg height="100%" preserveAspectRatio="none" width="100%">
        <Defs>
          <LinearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={design.viewerBackground} />
            <Stop
              offset="0.5"
              stopColor={design.viewerBackground}
              stopOpacity={0.5}
            />
            <Stop
              offset="1"
              stopColor={design.viewerBackground}
              stopOpacity={0}
            />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${gradientId})`} height="100%" width="100%" />
      </Svg>
    </View>
  )
}

// Two stories are two sides of a box. They meet at one edge, and each side
// turns around that edge.
function describeTurn(turn: CardTurn, place: number) {
  let side = 1

  if (turn.isRightToLeft) {
    side = -1
  }

  let angle = QUARTER_TURN

  if (turn.isFlat) {
    angle = 0
  }

  const places = [place - 1, place + 1]
  const halfWidth = (turn.width / 2) * side

  const shift = turn.position.interpolate({
    inputRange: places,
    outputRange: [turn.width * side, -turn.width * side],
    extrapolate: 'clamp',
  })

  const rotation = turn.position.interpolate({
    inputRange: places,
    outputRange: [`${angle * side}deg`, `${-angle * side}deg`],
    extrapolate: 'clamp',
  })

  // The edge changes sides exactly when the face lies flat, so nothing jumps.
  const edgePlaces = [place - 1, place - EDGE_CHANGE, place + EDGE_CHANGE]

  const edge = turn.position.interpolate({
    inputRange: edgePlaces,
    outputRange: [-halfWidth, -halfWidth, halfWidth],
    extrapolate: 'clamp',
  })

  const edgeBack = turn.position.interpolate({
    inputRange: edgePlaces,
    outputRange: [halfWidth, halfWidth, -halfWidth],
    extrapolate: 'clamp',
  })

  return {
    transform: [
      { perspective: PERSPECTIVE },
      { translateX: shift },
      { translateX: edge },
      { rotateY: rotation },
      { translateX: edgeBack },
    ],
  }
}

const QUARTER_TURN = 90
const PERSPECTIVE = 1100
const EDGE_CHANGE = 0.0001
const TURNED_DARKNESS = 0.7
const AVATAR_SIDE = 32
const LINE_HEIGHT = 2.5
// Lies on a picture, which does not follow the design either.
const EMPTY_LINE = 'rgba(250, 250, 250, 0.36)'
const SHADE_OVERFLOW = 44
const EDGE_DISTANCE = 12
const LINES_DISTANCE = 6

export const HEADING_TOP = EDGE_DISTANCE + LINE_HEIGHT + LINES_DISTANCE

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    face: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      backgroundColor: design.viewerControl,
      backfaceVisibility: 'hidden',
    },
    picture: {
      ...StyleSheet.absoluteFill,
      width: '100%',
      height: '100%',
    },
    words: {
      ...StyleSheet.absoluteFill,
      justifyContent: 'space-between',
    },
    top: {
      gap: LINES_DISTANCE,
      paddingTop: EDGE_DISTANCE,
      paddingHorizontal: 12,
    },
    lines: {
      flexDirection: 'row',
      gap: 4,
    },
    line: {
      flex: 1,
      height: LINE_HEIGHT,
      overflow: 'hidden',
      borderRadius: LINE_HEIGHT / 2,
      backgroundColor: EMPTY_LINE,
    },
    lineInk: {
      width: '100%',
      height: '100%',
      backgroundColor: design.viewerInk,
      transformOrigin: 'left center',
    },
    lineInkFromRight: {
      transformOrigin: 'right center',
    },
    heading: {
      height: TOUCH_SIDE,
      marginEnd: TOUCH_SIDE * 2,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    avatar: {
      width: AVATAR_SIDE,
      height: AVATAR_SIDE,
      overflow: 'hidden',
      borderRadius: AVATAR_SIDE / 2,
      backgroundColor: design.viewerControl,
    },
    name: {
      flexShrink: 1,
      color: design.viewerInk,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    note: {
      flexGrow: 1,
      color: design.viewerInk,
      fontSize: design.labelSize,
      opacity: 0.72,
    },
    bottom: {
      paddingTop: 12,
      paddingBottom: 28,
      paddingHorizontal: 20,
    },
    caption: {
      color: design.viewerInk,
      fontSize: 19,
      fontWeight: '500',
      letterSpacing: -0.2,
      lineHeight: 26,
    },
    shade: {
      ...StyleSheet.absoluteFill,
      opacity: 0.72,
      pointerEvents: 'none',
    },
    shadeAtTop: {
      bottom: -SHADE_OVERFLOW,
    },
    shadeAtBottom: {
      top: -SHADE_OVERFLOW * 2,
      transform: [{ scaleY: -1 }],
    },
    darkness: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.viewerBackground,
    },
  })

  return styles
}

prepareStyles(createStyles)
