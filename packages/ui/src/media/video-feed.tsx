import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { drawInsideRing } from '../design/inside-ring'
import { useLocale } from '../design/locale'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { useIsOnScreen } from '../illustrations/illustration-on-screen'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { ClipPage, type FeedClip } from './video-feed-clip'
import { isNearClip, pickClipIndex } from './video-feed-rules'

export type { FeedAction, FeedClip } from './video-feed-clip'

export interface ClipState {
  // Only the clip in sight ever plays.
  playing: boolean
}

const englishWords = {
  // Only heard, with a screen reader.
  play: 'Play',
  pause: 'Pause',
  positionInClip: 'Place in the clip',
  clipBefore: 'Clip before',
  nextClip: 'Next clip',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    videoFeed: typeof englishWords
  }
}

interface VideoFeedProps<Clip extends FeedClip> {
  clips: readonly Clip[]
  // What the feed is, for a screen reader.
  label: string
  // Your video, filling its place. Without it a clip shows its picture.
  renderClip?: (clip: Clip, state: ClipState) => ReactNode
  value?: string
  defaultValue?: string
  onValueChange?: (clipId: string) => void
  playing?: boolean
  defaultPlaying?: boolean
  onPlayingChange?: (isPlaying: boolean) => void
  progress?: number
  onSeek?: (share: number, clip: Clip) => void
  onLike?: (clip: Clip) => void
  onActionPress?: (actionId: string, clip: Clip) => void
  height?: number
  arrows?: boolean
  // The language of the numbers. The app's by default.
  locale?: string
  playLabel?: string
  pauseLabel?: string
  progressLabel?: string
  earlierLabel?: string
  laterLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ArrowButtonProps {
  icon: IconName
  label: string
  disabled: boolean
  onPress: () => void
}

export function VideoFeed<Clip extends FeedClip>({
  clips,
  label,
  renderClip,
  value,
  defaultValue,
  onValueChange,
  playing,
  defaultPlaying = true,
  onPlayingChange,
  progress = 0,
  onSeek,
  onLike,
  onActionPress,
  height,
  arrows = Platform.OS == 'web',
  locale: ownLocale,
  playLabel,
  pauseLabel,
  progressLabel,
  earlierLabel,
  laterLabel,
  style,
  entrance,
}: VideoFeedProps<Clip>) {
  const words = useWords('videoFeed', englishWords, {
    play: playLabel,
    pause: pauseLabel,
    positionInClip: progressLabel,
    clipBefore: earlierLabel,
    nextClip: laterLabel,
  })
  const looks = useLooks(describeLooks)
  const locale = useLocale(ownLocale)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useIsRightToLeft()
  const [storedValue, setStoredValue] = useState(defaultValue)
  const [storedPlaying, setStoredPlaying] = useState(defaultPlaying)
  const [size, setSize] = useState({ width: 0, height: height ?? FIRST_HEIGHT })

  const frameRef = useRef<ComponentRef<typeof View>>(null)
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const scrolledBy = useRef(0)
  const isOnScreen = useIsOnScreen(frameRef)

  const shownId = value ?? storedValue
  const chosenIndex = clips.findIndex(function isChosen(clip) {
    return clip.id == shownId
  })
  const shownIndex = Math.max(chosenIndex, 0)
  const isPlaying = playing ?? storedPlaying
  const lastIndex = clips.length - 1

  const [scroll] = useState(function createScroll() {
    return new Animated.Value(shownIndex * size.height)
  })

  // The clip was changed by the app, or the feed got another height.
  useEffect(
    function showChosenClip() {
      const indexInSight = pickClipIndex(
        scrolledBy.current,
        size.height,
        clips.length,
      )

      if (indexInSight == shownIndex) {
        return
      }

      scrollRef.current?.scrollTo({
        y: shownIndex * size.height,
        animated: false,
      })
    },
    [shownIndex, size.height, clips.length],
  )

  function changePlaying(nextPlaying: boolean) {
    if (nextPlaying == isPlaying) {
      return
    }

    setStoredPlaying(nextPlaying)
    onPlayingChange?.(nextPlaying)
  }

  function togglePlaying() {
    changePlaying(isPlaying == false)
  }

  const followScroll = useEffectEvent(function followScroll(scrolled: number) {
    scrolledBy.current = scrolled

    const nextIndex = pickClipIndex(scrolled, size.height, clips.length)
    const nextClip = clips[nextIndex]

    if (nextIndex == shownIndex || nextClip == null) {
      return
    }

    setStoredValue(nextClip.id)
    onValueChange?.(nextClip.id)

    // A pause belongs to one clip. The next one plays.
    changePlaying(true)
  })

  useEffect(
    function listenToScroll() {
      const listenerId = scroll.addListener(function noteScroll({ value: at }) {
        followScroll(at)
      })

      return function stopListening() {
        scroll.removeListener(listenerId)
      }
    },
    [scroll],
  )

  function goTo(index: number) {
    const nextIndex = Math.max(Math.min(index, lastIndex), 0)

    scrollRef.current?.scrollTo({
      y: nextIndex * size.height,
      animated: isMotionReduced == false,
    })
  }

  function goEarlier() {
    goTo(shownIndex - 1)
  }

  function goLater() {
    goTo(shownIndex + 1)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key != 'ArrowUp' && key != 'ArrowDown') {
      return
    }

    event.preventDefault()

    if (key == 'ArrowUp') {
      goEarlier()
      return
    }

    goLater()
  }

  function rememberSize(event: LayoutChangeEvent) {
    const { width, height: nextHeight } = event.nativeEvent.layout

    if (nextHeight > 0) {
      setSize({ width, height: nextHeight })
    }
  }

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scroll } } }],
    { useNativeDriver: canUseNativeDriver() },
  )

  function showClip(clip: Clip, index: number) {
    const isShown = index == shownIndex
    const plays = isShown && isPlaying && isOnScreen
    let clipProgress = 0

    if (isShown) {
      clipProgress = progress
    }

    if (isNearClip(index, shownIndex) == false) {
      return <View key={clip.id} style={{ height: size.height }} />
    }

    function pressAction(actionId: string) {
      onActionPress?.(actionId, clip)
    }

    function like() {
      onLike?.(clip)
    }

    function seek(share: number) {
      onSeek?.(share, clip)
    }

    return (
      <ClipPage
        clip={clip}
        height={size.height}
        isPlaying={isPlaying}
        isRightToLeft={isRightToLeft}
        isShown={isShown}
        key={clip.id}
        locale={locale}
        onAction={pressAction}
        onLike={onLike && like}
        onSeek={onSeek && seek}
        onTogglePlaying={togglePlaying}
        pauseLabel={words.pause}
        playLabel={words.play}
        progress={clipProgress}
        progressLabel={words.positionInClip}
        scroll={scroll}
        top={index * size.height}
        video={renderClip?.(clip, { playing: plays })}
        width={size.width}
      />
    )
  }

  return (
    <Entrance
      preset={entrance}
      style={[looks.outside, height == null && looks.filling, style]}
    >
      <View
        accessibilityLabel={label}
        onKeyDown={handleKeyDown}
        onLayout={rememberSize}
        ref={frameRef}
        role="group"
        style={[
          looks.frame,
          height == null && looks.filling,
          height != null && { height },
        ]}
      >
        <Animated.ScrollView
          decelerationRate="fast"
          nestedScrollEnabled
          onScroll={handleScroll}
          pagingEnabled
          ref={scrollRef}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          style={looks.scroller}
        >
          {clips.map(showClip)}
        </Animated.ScrollView>

        {arrows && (
          <View style={looks.arrows}>
            <ArrowButton
              disabled={shownIndex == 0}
              icon="chevron-up"
              label={words.clipBefore}
              onPress={goEarlier}
            />
            <ArrowButton
              disabled={shownIndex >= lastIndex}
              icon="chevron-down"
              label={words.nextClip}
              onPress={goLater}
            />
          </View>
        )}
      </View>
    </Entrance>
  )
}

function ArrowButton({ icon, label, disabled, onPress }: ArrowButtonProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.arrow,
      pressed && looks.pressedArrow,
      disabled && looks.disabledArrow,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={pickLook}
    >
      <Icon color={design.viewerInk} height={18} name={icon} width={18} />
    </Pressable>
  )
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const FIRST_HEIGHT = 560

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
    },
    filling: {
      flex: 1,
    },
    frame: {
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
    },
    scroller: {
      flex: 1,
    },
    arrows: {
      position: 'absolute',
      top: 12,
      end: 12,
      overflow: 'hidden',
      borderRadius: 20,
      backgroundColor: ARROW_SHADE,
    },
    arrow: {
      outlineColor: design.viewerInk,
      width: 40,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      ...drawInsideRing(19),
    },
    pressedArrow: {
      backgroundColor: ARROW_SHADE,
    },
    disabledArrow: {
      opacity: 0.35,
    },
  })

  return looks
}

const ARROW_SHADE = 'rgba(0, 0, 0, 0.3)'

prepareLooks(describeLooks)
