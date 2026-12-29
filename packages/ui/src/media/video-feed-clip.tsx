import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useFadeScale, useReducedMotion } from '../hooks/use-reduced-motion'
import { Icon, type IconName } from '../icons/icon'
import { FlyingHeart, HEART_RED, HeartPicture } from './double-tap-like-heart'
import { useTappedHearts } from './double-tap-like-touches'
import { FilmLine } from './video-feed-line'
import { writeShortCount } from './video-feed-rules'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

export interface FeedAction {
  id: string
  icon: IconName
  label: string
  // Shown below the icon, a large one in short: 12.4K.
  count?: number
  pressed?: boolean
}

export interface FeedClip {
  id: string
  title: string
  description?: string
  // How long the film is. The line then tells the time while it is moved.
  seconds?: number
  actions?: readonly FeedAction[]
  // A still that shows until the video covers it, so no clip begins black.
  picture?: ReactNode
}

interface ClipPageProps {
  clip: FeedClip
  video: ReactNode
  height: number
  width: number
  // How far the feed is scrolled, and where this clip begins in it.
  scroll: Animated.Value
  top: number
  isShown: boolean
  isPlaying: boolean
  isRightToLeft: boolean
  progress: number
  locale: string | undefined
  playLabel: string
  pauseLabel: string
  progressLabel: string
  onTogglePlaying: () => void
  onAction: (actionId: string) => void
  onLike: (() => void) | undefined
  onSeek: ((share: number) => void) | undefined
}

interface ActionButtonProps {
  action: FeedAction
  locale: string | undefined
  onPress: (actionId: string) => void
  onLayout: (actionId: string, event: LayoutChangeEvent) => void
}

export function ClipPage({
  clip,
  video,
  height,
  width,
  scroll,
  top,
  isShown,
  isPlaying,
  isRightToLeft,
  progress,
  locale,
  playLabel,
  pauseLabel,
  progressLabel,
  onTogglePlaying,
  onAction,
  onLike,
  onSeek,
}: ClipPageProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const fadeScale = useFadeScale()
  const [isScrubbing, setIsScrubbing] = useState(false)
  const columnPlace = useRef({ x: 0, y: 0 })
  const heartPlace = useRef<{ x: number; y: number } | null>(null)
  const [calm] = useState(function createCalm() {
    return new Animated.Value(1)
  })

  const actions = clip.actions ?? NO_ACTIONS

  const { hearts, touches, removeHeart } = useTappedHearts({
    disabled: false,
    readGoal,
    onSingleTap: onTogglePlaying,
    onDoubleTap: onLike,
  })

  // While the line is moved nothing else covers the film.
  useEffect(
    function clearFilm() {
      Animated.timing(calm, {
        toValue: Number(isScrubbing == false),
        duration: 160 * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [calm, fadeScale, isScrubbing],
  )

  // Hearts fly into the action with the heart, wherever it stands.
  function readGoal() {
    if (heartPlace.current == null) {
      return null
    }

    return {
      x: columnPlace.current.x + heartPlace.current.x,
      y: columnPlace.current.y + heartPlace.current.y,
    }
  }

  function rememberColumn(event: LayoutChangeEvent) {
    const { x, y } = event.nativeEvent.layout

    columnPlace.current = { x, y }
  }

  function rememberAction(actionId: string, event: LayoutChangeEvent) {
    const { x, y, width: actionWidth } = event.nativeEvent.layout
    const action = actions.find(function isMeasured({ id }) {
      return id == actionId
    })

    if (action?.icon == 'heart') {
      heartPlace.current = { x: x + actionWidth / 2, y: y + ACTION_SIDE / 2 }
    }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key == 'Enter' || key == ' ') {
      event.preventDefault()
      onTogglePlaying()
    }
  }

  // A click without a finger or a mouse comes from a screen reader.
  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      onTogglePlaying()
    }
  }

  function pickTouchLabel() {
    if (isPlaying) {
      return `${pauseLabel}, ${clip.title}`
    }

    return `${playLabel}, ${clip.title}`
  }

  const webClick = { onClick: handleWebClick }

  // Words of a clip that leaves are gone before the next one needs the place.
  const wordsShare = scroll.interpolate({
    inputRange: [top - height * 0.45, top, top + height * 0.45],
    outputRange: [0, 1, 0],
    extrapolate: 'clamp',
  })

  // The next clip slides over this one, which sinks into the dark behind it.
  const darkness = scroll.interpolate({
    inputRange: [top, top + height],
    outputRange: [0, 0.6],
    extrapolate: 'clamp',
  })

  const sink = scroll.interpolate({
    inputRange: [top, top + height],
    outputRange: [0, pickSinkDistance(height, isMotionReduced)],
    extrapolate: 'clamp',
  })

  return (
    <View
      aria-hidden={isShown == false}
      importantForAccessibility={pickImportance(isShown)}
      inert={isShown == false}
      style={[looks.page, { height }]}
    >
      <Animated.View
        style={[looks.film, { transform: [{ translateY: sink }] }]}
      >
        <View style={looks.film}>{clip.picture}</View>
        {video}
      </Animated.View>

      <Shade />

      <View
        accessibilityLabel={pickTouchLabel()}
        accessibilityRole="button"
        accessible={true}
        onAccessibilityTap={onTogglePlaying}
        onKeyDown={handleKeyDown}
        style={looks.touch}
        tabIndex={0}
        {...touches}
        {...(Platform.OS == 'web' && webClick)}
      />

      <PlayMark isSeen={isShown && isPlaying == false && !isScrubbing} />

      <Animated.View style={[looks.overFilm, { opacity: wordsShare }]}>
        <Animated.View style={[looks.words, { opacity: calm }]}>
          <Text numberOfLines={2} style={looks.title}>
            {clip.title}
          </Text>

          {clip.description != null && (
            <Text numberOfLines={2} style={looks.description}>
              {clip.description}
            </Text>
          )}
        </Animated.View>

        <Animated.View
          onLayout={rememberColumn}
          style={[looks.actions, { opacity: calm }]}
        >
          {actions.map(function showAction(action) {
            return (
              <ActionButton
                action={action}
                key={action.id}
                locale={locale}
                onLayout={rememberAction}
                onPress={onAction}
              />
            )
          })}
        </Animated.View>

        <FilmLine
          isRightToLeft={isRightToLeft}
          isScrubbing={isScrubbing}
          label={progressLabel}
          onScrubbingChange={setIsScrubbing}
          onSeek={onSeek}
          progress={progress}
          seconds={clip.seconds}
          width={width}
        />
      </Animated.View>

      <View aria-hidden={true} style={looks.hearts}>
        {hearts.map(function showHeart(heart) {
          return (
            <FlyingHeart
              color={HEART_RED}
              heart={heart}
              key={heart.id}
              onGone={removeHeart}
              onLanded={doNothing}
              side={104}
            />
          )
        })}
      </View>

      <Animated.View style={[looks.darkness, { opacity: darkness }]} />
    </View>
  )
}

function ActionButton({
  action,
  locale,
  onPress,
  onLayout,
}: ActionButtonProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const isPressed = action.pressed == true
  const isRedHeart = isPressed && action.icon == 'heart'
  let ink = design.viewerInk

  if (isPressed) {
    ink = design.viewerBackground
  }

  function press() {
    onPress(action.id)
  }

  function measure(event: LayoutChangeEvent) {
    onLayout(action.id, event)
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [looks.action, pressed && looks.touchedAction]
  }

  return (
    <Pressable
      accessibilityLabel={action.label}
      accessibilityRole="button"
      accessibilityValue={{ text: action.count?.toLocaleString(locale) ?? '' }}
      aria-pressed={action.pressed}
      onLayout={measure}
      onPress={press}
      style={pickLook}
    >
      <View
        style={[
          looks.actionPlate,
          isPressed && isRedHeart == false && looks.pressedPlate,
        ]}
      >
        {isRedHeart && <HeartPicture color={HEART_RED} side={30} />}
        {isRedHeart == false && (
          <Icon color={ink} height={23} name={action.icon} width={23} />
        )}
      </View>

      {action.count != null && (
        <Text style={looks.actionCount}>
          {writeShortCount(action.count, locale)}
        </Text>
      )}
    </Pressable>
  )
}

// Words stay readable on every film.
function Shade() {
  const looks = useLooks(describeLooks)

  return (
    <View aria-hidden={true} style={looks.shade}>
      <Svg height="100%" preserveAspectRatio="none" width="100%">
        <Defs>
          <LinearGradient id="video-feed-shade" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor="#000000" stopOpacity="0" />
            <Stop offset="0.45" stopColor="#000000" stopOpacity="0.22" />
            <Stop offset="1" stopColor="#000000" stopOpacity="0.68" />
          </LinearGradient>
        </Defs>
        <Rect fill="url(#video-feed-shade)" height="100%" width="100%" />
      </Svg>
    </View>
  )
}

function PlayMark({ isSeen }: { isSeen: boolean }) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [presence] = useState(function createPresence() {
    return new Animated.Value(Number(isSeen))
  })

  useEffect(
    function comeOrGo() {
      if (isMotionReduced) {
        presence.setValue(Number(isSeen))
        return
      }

      Animated.spring(presence, {
        toValue: Number(isSeen),
        bounciness: 0,
        speed: 26,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isMotionReduced, isSeen, presence],
  )

  const scale = presence.interpolate({
    inputRange: [0, 1],
    outputRange: [1.35, 1],
  })

  return (
    <Animated.View
      aria-hidden={true}
      style={[looks.playMark, { opacity: presence, transform: [{ scale }] }]}
    >
      <Svg height={34} viewBox="0 0 24 24" width={34}>
        <Path
          d="M8 5.6v12.800a1 1 0 0 0 1.500.860l10.600-6.400a1 1 0 0 0 0-1.720L9.500 4.740A1 1 0 0 0 8 5.600z"
          fill={design.viewerInk}
        />
      </Svg>
    </Animated.View>
  )
}

function pickImportance(isShown: boolean) {
  if (isShown) {
    return 'auto'
  }

  return 'no-hide-descendants'
}

// A browser scrolls ahead of the code, so there the film would tremble.
function pickSinkDistance(height: number, isMotionReduced: boolean) {
  if (Platform.OS == 'web' || isMotionReduced) {
    return 0
  }

  return height * 0.35
}

function isScreenReaderClick(click: object): boolean {
  if ('pointerType' in click == false || 'detail' in click == false) {
    return false
  }

  return click.pointerType == '' && click.detail == 0
}

function doNothing() {}

const NO_ACTIONS: readonly FeedAction[] = []
const ACTION_SIDE = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    page: {
      width: '100%',
      overflow: 'hidden',
      backgroundColor: design.viewerBackground,
    },
    film: {
      ...StyleSheet.absoluteFill,
    },
    shade: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      height: 240,
      pointerEvents: 'none',
    },
    touch: {
      ...StyleSheet.absoluteFill,
      outlineColor: design.viewerInk,
      outlineOffset: -4,
      cursor: 'pointer',
      userSelect: 'none',
    },
    playMark: {
      position: 'absolute',
      top: '50%',
      start: '50%',
      width: 76,
      height: 76,
      marginTop: -38,
      marginStart: -38,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 38,
      backgroundColor: MARK_SHADE,
      pointerEvents: 'none',
    },
    overFilm: {
      ...StyleSheet.absoluteFill,
      pointerEvents: 'box-none',
    },
    words: {
      position: 'absolute',
      start: 16,
      end: 76,
      bottom: 26,
      gap: 4,
      pointerEvents: 'none',
    },
    title: {
      color: design.viewerInk,
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 21,
    },
    description: {
      color: design.viewerInk,
      fontSize: 14,
      lineHeight: 19,
      opacity: 0.86,
    },
    actions: {
      position: 'absolute',
      end: 10,
      bottom: 26,
      alignItems: 'center',
      gap: 14,
      pointerEvents: 'box-none',
    },
    action: {
      outlineColor: design.viewerInk,
      minWidth: ACTION_SIDE,
      alignItems: 'center',
      gap: 3,
      cursor: 'pointer',
    },
    touchedAction: {
      transform: [{ scale: 0.9 }],
    },
    actionPlate: {
      width: ACTION_SIDE,
      height: ACTION_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: ACTION_SIDE / 2,
      backgroundColor: PLATE_SHADE,
    },
    pressedPlate: {
      backgroundColor: design.viewerInk,
    },
    actionCount: {
      color: design.viewerInk,
      fontSize: 12,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      textShadowColor: MARK_SHADE,
      textShadowRadius: 4,
    },
    hearts: {
      ...StyleSheet.absoluteFill,
      pointerEvents: 'none',
    },
    darkness: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.viewerBackground,
      pointerEvents: 'none',
    },
  })

  return looks
}

// Dark enough for white signs on the lightest film.
const MARK_SHADE = 'rgba(0, 0, 0, 0.46)'
const PLATE_SHADE = 'rgba(0, 0, 0, 0.3)'

prepareLooks(describeLooks)
