import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  BackHandler,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { PlayPauseMark, TrackMark } from './audio-player-marks'
import { PlayingDirection, useIsRightToLeft } from './audio-player-wave'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import {
  BarProgress,
  FocusEdge,
  focusOn,
  Glow,
  PanelButton,
} from './mini-player-parts'
import {
  BAR_BUTTONS_WIDTH,
  BAR_HEIGHT,
  describeShape,
  HANDLE_HEIGHT,
  readGrowth,
  type StageSize,
  shouldBeOpen,
} from './mini-player-shape'
import { Text } from './text'
import { useControlledOpen } from './use-controlled-open'
import { useReducedMotion } from './use-reduced-motion'
import { useWords } from './use-words'
import { neverScrolls } from './web-touches'

interface MiniPlayerWords {
  lyrics: string
  openPlayer: string
  closePlayer: string
  play: string
  pause: string
  next: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    miniPlayer: MiniPlayerWords
  }
}

const englishWords = {
  lyrics: 'Lyrics',
  // Only heard, with a screen reader.
  openPlayer: 'Open player',
  closePlayer: 'Close player',
  play: 'Play',
  pause: 'Pause',
  next: 'Next',
}

interface MiniPlayerProps {
  cover: ReactNode
  title: string
  description?: string
  // The controls of the grown player, such as an AudioPlayer.
  children: ReactNode
  playing: boolean
  onPlayingChange: (playing: boolean) => void
  // Play was pressed, and the sound is still on its way.
  loading?: boolean
  position?: number
  seconds?: number
  onNext?: () => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  panel?: ReactNode
  panelLabel?: string
  panelOpen?: boolean
  defaultPanelOpen?: boolean
  onPanelOpenChange?: (open: boolean) => void
  tint?: string
  tabBarHeight?: number
  topInset?: number
  bottomInset?: number
  openLabel?: string
  closeLabel?: string
  playLabel?: string
  pauseLabel?: string
  nextLabel?: string
  style?: StyleProp<ViewStyle>
}

interface PlayerTouch {
  startX: number
  startY: number
  lastY: number
  lastMilliseconds: number
  upwardSpeed: number
  startGrowth: number
  isOnPanel: boolean
  isDragging: boolean
}

interface Rests {
  bar: number
  open: number
  besidePanel: number
}

interface Glide {
  value: Animated.Value
  toValue: number
  isMotionReduced: boolean
}

export function MiniPlayer({
  cover,
  title,
  description,
  children,
  playing,
  onPlayingChange,
  loading = false,
  position,
  seconds = 0,
  onNext,
  open,
  defaultOpen = false,
  onOpenChange,
  panel,
  panelLabel,
  panelOpen,
  defaultPanelOpen = false,
  onPanelOpenChange,
  tint,
  tabBarHeight = 0,
  topInset = 0,
  bottomInset = 0,
  openLabel,
  closeLabel,
  playLabel,
  pauseLabel,
  nextLabel,
  style,
}: MiniPlayerProps) {
  const words = useWords('miniPlayer', englishWords, {
    lyrics: panelLabel,
    openPlayer: openLabel,
    closePlayer: closeLabel,
    play: playLabel,
    pause: pauseLabel,
    next: nextLabel,
  })
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useIsRightToLeft()
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const panelState = useControlledOpen(
    panelOpen,
    defaultPanelOpen,
    onPanelOpenChange,
  )
  const hasPanel = panel != null
  const isPanelOpen = hasPanel && panelState.isOpen

  const [stage, setStage] = useState<StageSize>({ width: 0, height: 0 })
  const [controlsHeight, setControlsHeight] = useState(CONTROLS_GUESS)
  const [isGrown, setIsGrown] = useState(isOpen)
  const [isPanelShown, setIsPanelShown] = useState(isPanelOpen)
  // Counts the drags that ended, so the shape settles even when the app keeps
  // it as it was.
  const [endedDrags, setEndedDrags] = useState(0)

  const touch = useRef<PlayerTouch | null>(null)
  const hasJustDragged = useRef(false)
  const openButton = useRef<ViewInstance>(null)
  const closeButton = useRef<ViewInstance>(null)
  const wasOpen = useRef(isOpen)

  // 0 is the bar, 1 the grown player.
  const [growth] = useState(function createGrowth() {
    return new Animated.Value(Number(isOpen))
  })
  // 0 is the large cover, 1 the small one with the panel under it.
  const [panelShare] = useState(function createPanelShare() {
    return new Animated.Value(Number(isPanelOpen))
  })
  const [liveliness] = useState(function createLiveliness() {
    return new Animated.Value(Number(playing))
  })

  if (isOpen && isGrown == false) {
    setIsGrown(true)
  }

  if (isPanelOpen && isPanelShown == false) {
    setIsPanelShown(true)
  }

  const shape = describeShape({
    stage,
    tabBarHeight,
    topInset,
    bottomInset,
    controlsHeight,
    hasPanel,
    padding: design.dialogPadding,
  })
  const barWidth = stage.width - shape.bar.side * 2
  const openWidth = stage.width - shape.open.side * 2

  // biome-ignore lint/correctness/useExhaustiveDependencies: a drag that ended lets the shape settle again
  useEffect(
    function growOrShrink() {
      glide({
        value: growth,
        toValue: Number(isOpen),
        isMotionReduced,
      }).start(function forgetGrownPart({ finished }) {
        if (finished && isOpen == false) {
          setIsGrown(false)
        }
      })
    },
    [isOpen, endedDrags, isMotionReduced, growth],
  )

  useEffect(
    function showOrHidePanel() {
      glide({
        value: panelShare,
        toValue: Number(isPanelOpen),
        isMotionReduced,
      }).start(function forgetPanel({ finished }) {
        if (finished && isPanelOpen == false) {
          setIsPanelShown(false)
        }
      })
    },
    [isPanelOpen, isMotionReduced, panelShare],
  )

  useEffect(
    function liftCoverWhilePlaying() {
      glide({
        value: liveliness,
        toValue: Number(playing),
        isMotionReduced,
      }).start()
    },
    [playing, isMotionReduced, liveliness],
  )

  useEffect(
    function moveFocus() {
      if (wasOpen.current == isOpen) {
        return
      }

      wasOpen.current = isOpen

      if (isOpen) {
        focusOn(closeButton.current)
        return
      }

      focusOn(openButton.current)
    },
    [isOpen],
  )

  // The back button of an Android phone.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only an open player listens
  useEffect(
    function closeWithBackButton() {
      if (isOpen == false || Platform.OS != 'android') {
        return
      }

      const listener = BackHandler.addEventListener(
        'hardwareBackPress',
        function closeFirst() {
          changeOpen(false)
          return true
        },
      )

      return function stopListening() {
        listener.remove()
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen, onOpenChange],
  )

  function openPlayer() {
    if (hasJustDragged.current == false) {
      changeOpen(true)
    }
  }

  function closePlayer() {
    changeOpen(false)
  }

  function closeByHandle() {
    if (hasJustDragged.current == false) {
      closePlayer()
    }
  }

  function togglePlaying() {
    if (hasJustDragged.current == false) {
      onPlayingChange(playing == false)
    }
  }

  // A mouse that lets go on the button it started from also presses it.
  function ignoreNextPress() {
    hasJustDragged.current = true

    setTimeout(function allowPresses() {
      hasJustDragged.current = false
    }, REST_MILLISECONDS)
  }

  function togglePanel() {
    panelState.changeOpen(isPanelOpen == false)
  }

  function measureStage(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setStage({ width, height })
  }

  function measureControls(event: LayoutChangeEvent) {
    setControlsHeight(Math.round(event.nativeEvent.layout.height))
  }

  function closeWithEscape(event: KeyDownEvent) {
    if (isOpen && event.nativeEvent.key == 'Escape') {
      event.stopPropagation()
      closePlayer()
    }
  }

  function rememberTouch(event: GestureResponderEvent) {
    const { pageX, pageY, timestamp } = event.nativeEvent

    touch.current = {
      startX: pageX,
      startY: pageY,
      lastY: pageY,
      lastMilliseconds: timestamp,
      upwardSpeed: 0,
      startGrowth: Number(isOpen),
      isOnPanel: false,
      isDragging: false,
    }

    return false
  }

  // The panel scrolls by itself, so a finger there never moves the player.
  function leaveTouchToPanel() {
    if (touch.current != null) {
      touch.current.isOnPanel = true
    }

    return false
  }

  function shouldTakeDrag(event: GestureResponderEvent) {
    const finger = touch.current

    if (finger == null || finger.isOnPanel) {
      return false
    }

    const movedDown = event.nativeEvent.pageY - finger.startY
    const movedAcross = event.nativeEvent.pageX - finger.startX
    let movedInward = -movedDown

    if (isOpen) {
      movedInward = movedDown
    }

    return movedInward > DRAG_START && movedInward > Math.abs(movedAcross)
  }

  function startDrag(event: GestureResponderEvent) {
    const finger = touch.current

    if (finger == null) {
      return
    }

    finger.isDragging = true
    finger.startY = event.nativeEvent.pageY
    growth.stopAnimation(function keepGrowth(stoppedGrowth) {
      finger.startGrowth = stoppedGrowth
    })
    setIsGrown(true)
  }

  function followFinger(event: GestureResponderEvent) {
    const finger = touch.current

    if (finger == null || finger.isDragging == false) {
      return
    }

    const { pageY, timestamp } = event.nativeEvent
    const passedMilliseconds = timestamp - finger.lastMilliseconds

    if (passedMilliseconds > 0) {
      finger.upwardSpeed = (finger.lastY - pageY) / passedMilliseconds
      finger.lastY = pageY
      finger.lastMilliseconds = timestamp
    }

    growth.setValue(readFingerGrowth(finger, pageY))
  }

  function readFingerGrowth(finger: PlayerTouch, pageY: number): number {
    return readGrowth({
      startGrowth: finger.startGrowth,
      movedUp: finger.startY - pageY,
      travel: shape.travel,
    })
  }

  function letGo(event: GestureResponderEvent) {
    const finger = touch.current

    touch.current = null

    if (finger == null || finger.isDragging == false) {
      return
    }

    ignoreNextPress()

    const { pageY, timestamp } = event.nativeEvent
    let upwardSpeed = finger.upwardSpeed

    // A finger that stood still before it let go is not a flick.
    if (timestamp - finger.lastMilliseconds > REST_MILLISECONDS) {
      upwardSpeed = 0
    }

    const nextOpen = shouldBeOpen({
      growth: readFingerGrowth(finger, pageY),
      upwardSpeed,
      wasOpen: isOpen,
    })

    setEndedDrags(endedDrags + 1)

    if (nextOpen != isOpen) {
      changeOpen(nextOpen)
    }
  }

  function loseFinger() {
    touch.current = null
    setEndedDrags(endedDrags + 1)
  }

  function keepFinger() {
    return false
  }

  const drags = {
    onStartShouldSetResponderCapture: rememberTouch,
    onMoveShouldSetResponder: shouldTakeDrag,
    onResponderGrant: startDrag,
    onResponderMove: followFinger,
    onResponderRelease: letGo,
    onResponderTerminate: loseFinger,
    onResponderTerminationRequest: keepFinger,
  }

  function grow(bar: number, grown: number) {
    return growth.interpolate({ inputRange: [0, 1], outputRange: [bar, grown] })
  }

  // A part has three places: on the bar, in the grown player, and beside the
  // open panel. It moves between the last two while the player grows, too.
  function travel({ bar, open: grown, besidePanel }: Rests) {
    const grownPlace = panelShare.interpolate({
      inputRange: [0, 1],
      outputRange: [grown, besidePanel],
    })

    return Animated.add(grow(bar, 0), Animated.multiply(growth, grownPlace))
  }

  function describeCorners() {
    const barRadius = design.radiusExtraLarge + 2
    let openRadius = barRadius + 8

    if (shape.fillsScreen) {
      openRadius = 0
    }

    return growth.interpolate({
      inputRange: [0, 0.94, 1],
      outputRange: [barRadius, barRadius + 8, openRadius],
    })
  }

  // A resting cover steps back a little, and comes forward when music plays.
  const steppedBack = Animated.multiply(
    liveliness.interpolate({
      inputRange: [0, 1],
      outputRange: [PAUSED_SHRINK, 0],
    }),
    growth,
  )
  const largeCoverShare = panelShare.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  })
  const coverScale = Animated.subtract(
    1,
    Animated.multiply(steppedBack, largeCoverShare),
  )

  const coverMove = {
    start: travel({
      bar: shape.coverOnBar.start,
      open: shape.coverOpen.start,
      besidePanel: shape.coverBesidePanel.start,
    }),
    top: travel({
      bar: shape.coverOnBar.top,
      open: shape.coverOpen.top,
      besidePanel: shape.coverBesidePanel.top,
    }),
    width: travel({
      bar: shape.coverOnBar.side,
      open: shape.coverOpen.side,
      besidePanel: shape.coverBesidePanel.side,
    }),
    height: travel({
      bar: shape.coverOnBar.side,
      open: shape.coverOpen.side,
      besidePanel: shape.coverBesidePanel.side,
    }),
    borderRadius: travel({
      bar: design.radiusMedium + 1,
      open: design.radiusExtraLarge,
      besidePanel: design.radiusLarge,
    }),
    transform: [{ scale: coverScale }],
  }

  const wordsMove = {
    start: travel({
      bar: shape.wordsOnBar.start,
      open: shape.wordsOpen.start,
      besidePanel: shape.wordsBesidePanel.start,
    }),
    top: travel({
      bar: shape.wordsOnBar.top,
      open: shape.wordsOpen.top,
      besidePanel: shape.wordsBesidePanel.top,
    }),
    width: travel({
      bar: shape.wordsOnBar.width,
      open: shape.wordsOpen.width,
      besidePanel: shape.wordsBesidePanel.width,
    }),
    transform: [
      {
        scale: travel({
          bar: shape.wordsOnBar.scale,
          open: shape.wordsOpen.scale,
          besidePanel: shape.wordsBesidePanel.scale,
        }),
      },
    ],
  }

  // On their way under the large cover the words would stand on it, so they step
  // out for a moment. Beside the open panel nothing is in their way.
  const hiddenByGrowing = growth.interpolate(CROSSING)
  const hiddenByPanel = panelShare.interpolate(CROSSING)
  const wordsLight = Animated.subtract(
    1,
    Animated.add(
      Animated.multiply(hiddenByGrowing, largeCoverShare),
      Animated.multiply(hiddenByPanel, growth),
    ),
  )

  const barLight = growth.interpolate({
    inputRange: [0, 0.25],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })
  const grownLight = growth.interpolate({
    inputRange: [0.15, 0.75],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  const corners = { borderRadius: describeCorners() }
  let grownRole: 'dialog' | 'group' = 'group'
  let playWords = words.play

  if (isOpen) {
    grownRole = 'dialog'
  }

  if (playing) {
    playWords = words.pause
  }

  return (
    <View
      onLayout={measureStage}
      pointerEvents="box-none"
      style={[looks.stage, stage.width == 0 && looks.unmeasured, style]}
    >
      <Animated.View
        pointerEvents={pickTouches(isOpen)}
        style={[looks.scrim, { opacity: growth }]}
      >
        <Pressable
          accessible={false}
          aria-hidden
          focusable={false}
          onPress={closePlayer}
          style={looks.fill}
          tabIndex={-1}
        />
      </Animated.View>

      <Animated.View
        {...drags}
        accessibilityLabel={title}
        accessibilityViewIsModal={isOpen}
        aria-modal={isOpen}
        onAccessibilityEscape={closePlayer}
        onKeyDown={closeWithEscape}
        role={grownRole}
        style={[
          looks.shape,
          corners,
          {
            start: grow(shape.bar.side, shape.open.side),
            end: grow(shape.bar.side, shape.open.side),
            bottom: grow(shape.bar.bottom, shape.open.bottom),
            height: grow(shape.bar.height, shape.open.height),
          },
        ]}
      >
        <Animated.View style={[looks.window, corners]}>
          {isOpen && <FocusEdge onReach={closeButton} />}

          <Pressable
            accessibilityLabel={joinWords([
              words.openPlayer,
              title,
              description,
            ])}
            accessibilityRole="button"
            aria-expanded={isOpen}
            aria-hidden={isOpen}
            disabled={isOpen}
            onPress={openPlayer}
            ref={openButton}
            style={looks.openButton}
          />

          {isGrown && (
            <Animated.View
              pointerEvents="box-none"
              style={[
                looks.grownLayer,
                {
                  width: openWidth,
                  height: shape.open.height,
                  start: grow((barWidth - openWidth) / 2, 0),
                  opacity: grownLight,
                },
              ]}
            >
              {tint != null && <Glow tint={tint} />}

              <View
                pointerEvents="box-none"
                style={[looks.handlePlace, { top: topInset }]}
              >
                <Pressable
                  accessibilityLabel={words.closePlayer}
                  accessibilityRole="button"
                  onPress={closeByHandle}
                  ref={closeButton}
                  style={looks.handleButton}
                >
                  <View style={looks.handle} />
                </Pressable>
              </View>

              {isPanelShown && (
                <Animated.View
                  onStartShouldSetResponderCapture={leaveTouchToPanel}
                  style={[
                    looks.panel,
                    {
                      top: shape.panelTop,
                      bottom: shape.panelBottom,
                      opacity: panelShare,
                    },
                  ]}
                >
                  {panel}
                </Animated.View>
              )}

              <View
                pointerEvents="box-none"
                style={[looks.grownBottom, { bottom: shape.controlsBottom }]}
              >
                <View onLayout={measureControls}>{children}</View>

                {hasPanel && (
                  <PanelButton
                    isOpen={isPanelOpen}
                    label={words.lyrics}
                    onPress={togglePanel}
                  />
                )}
              </View>
            </Animated.View>
          )}

          <Animated.View
            aria-hidden={true}
            pointerEvents="none"
            style={[looks.cover, coverMove]}
          >
            <Animated.View
              style={[
                looks.coverShadow,
                { borderRadius: coverMove.borderRadius, opacity: growth },
              ]}
            />
            <Animated.View
              style={[
                looks.coverWindow,
                { borderRadius: coverMove.borderRadius },
              ]}
            >
              {cover}
            </Animated.View>
          </Animated.View>

          <Animated.View
            aria-hidden={isOpen == false}
            pointerEvents="none"
            style={[
              looks.words,
              isRightToLeft && looks.rightToLeftWords,
              wordsMove,
              { opacity: wordsLight },
            ]}
          >
            <Text
              maxFontSizeMultiplier={MOST_WORDS_GROWTH}
              numberOfLines={1}
              style={looks.title}
            >
              {title}
            </Text>
            {description != null && (
              <Text
                maxFontSizeMultiplier={MOST_WORDS_GROWTH}
                numberOfLines={1}
                style={looks.description}
              >
                {description}
              </Text>
            )}
          </Animated.View>

          <Animated.View
            aria-hidden={isOpen}
            pointerEvents={pickTouches(isOpen == false)}
            style={[looks.barButtonsPlace, { opacity: barLight }]}
          >
            <PlayingDirection style={looks.barButtons}>
              <Pressable
                accessibilityLabel={playWords}
                accessibilityRole="button"
                aria-busy={playing && loading}
                disabled={isOpen}
                onPress={togglePlaying}
                style={pickButtonLook}
              >
                <PlayPauseMark
                  color={design.foreground}
                  loading={loading}
                  playing={playing}
                  side={28}
                />
              </Pressable>

              {onNext != null && (
                <Pressable
                  accessibilityLabel={words.next}
                  accessibilityRole="button"
                  disabled={isOpen}
                  onPress={onNext}
                  style={pickButtonLook}
                >
                  <TrackMark
                    color={design.foreground}
                    direction="forward"
                    side={24}
                  />
                </Pressable>
              )}
            </PlayingDirection>
          </Animated.View>

          {position != null && seconds > 0 && (
            <Animated.View style={[looks.progressPlace, { opacity: barLight }]}>
              <BarProgress
                playing={playing && loading == false}
                position={position}
                seconds={seconds}
              />
            </Animated.View>
          )}

          <Animated.View style={[looks.edge, corners]} />

          {isOpen && <FocusEdge onReach={closeButton} />}
        </Animated.View>
      </Animated.View>
    </View>
  )

  function pickButtonLook({ pressed }: { pressed: boolean }) {
    return [looks.barButton, pressed && looks.pressed]
  }
}

function pickTouches(takesTouches: boolean): 'auto' | 'none' {
  if (takesTouches) {
    return 'auto'
  }

  return 'none'
}

function joinWords(words: (string | undefined)[]): string {
  return words.filter(Boolean).join(', ')
}

function glide({ value, toValue, isMotionReduced }: Glide) {
  if (isMotionReduced) {
    return Animated.timing(value, {
      toValue,
      duration: 0,
      useNativeDriver: false,
    })
  }

  // The shape keeps its corners only when the real width and height change, and
  // the native driver cannot change those.
  return Animated.spring(value, {
    toValue,
    stiffness: 230,
    damping: 27,
    mass: 1,
    overshootClamping: true,
    useNativeDriver: false,
  })
}

const CROSSING = {
  inputRange: [0, 0.12, 0.72, 1],
  outputRange: [0, 1, 1, 0],
}

const CONTROLS_GUESS = 170
const DRAG_START = 5
const REST_MILLISECONDS = 80
const PAUSED_SHRINK = 0.1
// The bar is as high as two lines of words, so they grow only a little.
const MOST_WORDS_GROWTH = 1.2

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    stage: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
    },
    unmeasured: {
      opacity: 0,
    },
    fill: {
      ...StyleSheet.absoluteFill,
      // What stands outside of it is cut off, so the ring of the keys stays inside.
      outlineOffset: -4,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    shape: {
      position: 'absolute',
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
      ...neverScrolls,
      userSelect: 'none',
    },
    window: {
      flex: 1,
      overflow: 'hidden',
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    edge: {
      ...StyleSheet.absoluteFill,
      borderWidth: 1,
      borderColor: design.border,
      borderCurve: 'continuous',
      pointerEvents: 'none',
    },
    openButton: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      height: BAR_HEIGHT,
      borderRadius: design.radiusExtraLarge,
      // What stands outside of it is cut off, so the ring of the keys stays inside.
      outlineOffset: -4,
    },
    grownLayer: {
      position: 'absolute',
      top: 0,
    },
    handlePlace: {
      position: 'absolute',
      start: 0,
      end: 0,
      alignItems: 'center',
    },
    handleButton: {
      width: 96,
      height: HANDLE_HEIGHT,
      alignItems: 'center',
      paddingTop: 12,
      borderRadius: design.radiusLarge,
    },
    handle: {
      width: 40,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: design.switchTrack,
    },
    panel: {
      position: 'absolute',
      start: design.dialogPadding,
      end: design.dialogPadding,
    },
    grownBottom: {
      position: 'absolute',
      start: design.dialogPadding,
      end: design.dialogPadding,
      gap: 20,
    },
    cover: {
      position: 'absolute',
    },
    coverShadow: {
      ...StyleSheet.absoluteFill,
      borderCurve: 'continuous',
      boxShadow: design.dialogShadow,
    },
    coverWindow: {
      flex: 1,
      overflow: 'hidden',
      borderCurve: 'continuous',
    },
    words: {
      position: 'absolute',
      transformOrigin: 'left top',
    },
    rightToLeftWords: {
      transformOrigin: 'right top',
    },
    title: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 21,
    },
    description: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 19,
    },
    barButtonsPlace: {
      position: 'absolute',
      top: 0,
      end: 6,
      width: BAR_BUTTONS_WIDTH - 6,
      alignItems: 'flex-end',
    },
    barButtons: {
      height: BAR_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
    },
    barButton: {
      width: 46,
      height: 46,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 23,
    },
    pressed: {
      opacity: 0.55,
    },
    progressPlace: {
      position: 'absolute',
      start: 68,
      end: 16,
      bottom: 5,
      pointerEvents: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
