import {
  createContext,
  type ReactNode,
  useContext,
  useId,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type GestureResponderEvent,
  I18nManager,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import {
  describeMelt,
  describePictureMove,
  readMeltDistance,
  resistHeaderPull,
} from './parallax-header-moves'

export interface Parallax {
  scrolledDown: Animated.Value
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
}

interface ParallaxHeaderProps {
  picture: ReactNode
  title: string
  description?: string
  leading?: ReactNode
  trailing?: ReactNode
  children: ReactNode
  height?: number
  topInset?: number
  parallax?: Parallax
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
  style?: StyleProp<ViewStyle>
}

interface PictureProps {
  picture: ReactNode
  description: string | undefined
  height: number
  travel: Animated.AnimatedInterpolation<number>
  meltDistance: number
}

// The header draws the picture. Your own list says where it stands: first.
const drawnPicture = createContext<ReactNode>(null)

// For a page that scrolls by itself, such as a FlatList.
export function useParallax(): Parallax {
  const [scrolledDown] = useState(function createScrolledDown() {
    return new Animated.Value(0)
  })

  function onScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    scrolledDown.setValue(nativeEvent.contentOffset.y)
  }

  return { onScroll, scrolledDown }
}

export function ParallaxHeaderPicture() {
  return useContext(drawnPicture)
}

interface TravellingTitleProps {
  title: string
  travel: Animated.AnimatedInterpolation<number>
  titleTop: number
  barMiddle: number
  barStart: number
  meltDistance: number
}

export function ParallaxHeader({
  picture,
  title,
  description,
  leading,
  trailing,
  children,
  height = 320,
  topInset = 0,
  parallax,
  onScroll,
  style,
}: ParallaxHeaderProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [leadingWidth, setLeadingWidth] = useState(0)
  const ownParallax = useParallax()
  const { scrolledDown } = parallax ?? ownParallax
  const { pull, pullHandlers, rememberScroll } = usePull(isMotionReduced)

  const barHeight = BAR_HEIGHT + topInset
  const meltDistance = readMeltDistance({ height, barHeight })
  const melt = describeMelt(meltDistance)
  const travel = Animated.subtract(scrolledDown, pull)
  const titleBottom = pickTitleBottom(description)
  const barLook = { opacity: fadeIn(travel, melt.bar) }

  const followScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrolledDown } } }],
    {
      useNativeDriver: canUseNativeDriver(),
      listener: handleScroll,
    },
  )

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    rememberScroll(event.nativeEvent.contentOffset.y)

    if (onScroll != null) {
      onScroll(event)
    }
  }

  function rememberLeadingWidth(event: LayoutChangeEvent) {
    setLeadingWidth(event.nativeEvent.layout.width)
  }

  const pictureOnPage = (
    <PictureOnPage
      description={description}
      height={height}
      meltDistance={meltDistance}
      picture={picture}
      travel={travel}
    />
  )

  function showPage() {
    if (parallax != null) {
      return (
        <drawnPicture.Provider value={pictureOnPage}>
          <View style={looks.scroll}>{children}</View>
        </drawnPicture.Provider>
      )
    }

    return (
      <Animated.ScrollView
        onScroll={followScroll}
        overScrollMode="never"
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={looks.scroll}
      >
        <Animated.View
          {...(Platform.OS == 'android' && pullHandlers)}
          style={[looks.page, { transform: [{ translateY: pull }] }]}
        >
          <View {...(Platform.OS == 'web' && pullHandlers)}>
            {pictureOnPage}
          </View>

          <View style={looks.content}>{children}</View>
        </Animated.View>
      </Animated.ScrollView>
    )
  }

  return (
    <View style={[looks.frame, style]}>
      {showPage()}

      <Animated.View
        pointerEvents="none"
        style={[looks.bar, { height: barHeight }, barLook]}
      />

      <TravellingTitle
        barMiddle={topInset + BAR_HEIGHT / 2}
        barStart={leadingWidth + BAR_PADDING * 2}
        meltDistance={meltDistance}
        title={title}
        titleTop={height - titleBottom - TITLE_LINE}
        travel={travel}
      />

      <View pointerEvents="box-none" style={[looks.barEnds, { top: topInset }]}>
        <View onLayout={rememberLeadingWidth}>{leading}</View>
        <View>{trailing}</View>
      </View>
    </View>
  )
}

// The outer layer stretches and cuts, so the picture never shows behind the
// rows of a list. The inner one trails behind the page.
function PictureOnPage({
  picture,
  description,
  height,
  travel,
  meltDistance,
}: PictureProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const melt = describeMelt(meltDistance)
  const pictureMove = describePictureMove({ height, isMotionReduced })

  const stretch = {
    transform: [
      {
        translateY: travel.interpolate({
          inputRange: pictureMove.scrolled,
          outputRange: pictureMove.pulledPlaces,
          extrapolateRight: 'clamp',
        }),
      },
      {
        scale: travel.interpolate({
          inputRange: pictureMove.scrolled,
          outputRange: pictureMove.sizes,
          extrapolateRight: 'clamp',
        }),
      },
    ],
  }

  const trail = {
    transform: [
      {
        translateY: travel.interpolate({
          inputRange: pictureMove.scrolled,
          outputRange: pictureMove.trailingPlaces,
          extrapolateLeft: 'clamp',
        }),
      },
    ],
  }

  const veilLook = { opacity: fadeIn(travel, melt.veil) }
  const descriptionLook = { opacity: fadeOut(travel, melt.description) }

  return (
    <View style={{ height }}>
      <Animated.View style={[looks.layer, looks.cut, stretch]}>
        <Animated.View style={[looks.layer, trail]}>
          <View style={looks.picture}>{picture}</View>
          <PictureShade />
          <Animated.View style={[looks.layer, looks.veil, veilLook]} />
        </Animated.View>
      </Animated.View>

      {description != null && (
        <Animated.View style={[looks.descriptionPlace, descriptionLook]}>
          <Text numberOfLines={1} style={looks.description}>
            {description}
          </Text>
        </Animated.View>
      )}
    </View>
  )
}

// One title, twice: white on the picture, and the color of words on the bar.
// Both fly the same way, so people see a single title that changes its color.
function TravellingTitle({
  title,
  travel,
  titleTop,
  barMiddle,
  barStart,
  meltDistance,
}: TravellingTitleProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isRightToLeft = useIsRightToLeft()
  const melt = describeMelt(meltDistance)
  const barSize = design.titleSize / design.pageTitleSize

  let sideways = barStart - PAGE_PADDING
  let origin = 'left center'

  if (isRightToLeft) {
    sideways = -sideways
    origin = 'right center'
  }

  const flight = {
    top: titleTop,
    transformOrigin: origin,
    transform: [
      {
        translateY: travel.interpolate({
          inputRange: [-meltDistance, 0, meltDistance],
          outputRange: [meltDistance, 0, barMiddle - titleTop - TITLE_LINE / 2],
          extrapolateRight: 'clamp',
        }),
      },
      {
        translateX: travel.interpolate({
          inputRange: [meltDistance * 0.4, meltDistance],
          outputRange: [0, sideways],
          extrapolate: 'clamp',
        }),
      },
      {
        scale: travel.interpolate({
          inputRange: [0, meltDistance],
          outputRange: [1, barSize],
          extrapolate: 'clamp',
        }),
      },
    ],
  }

  return (
    <Animated.View pointerEvents="none" style={[looks.title, flight]}>
      <Animated.View
        aria-hidden
        style={[looks.titlePlace, { opacity: fadeOut(travel, melt.ink) }]}
      >
        <Text numberOfLines={1} style={[looks.titleWords, looks.inkOnPicture]}>
          {title}
        </Text>
      </Animated.View>
      <Animated.View
        style={[looks.titlePlace, { opacity: fadeIn(travel, melt.ink) }]}
      >
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          style={[looks.titleWords, looks.inkOnBar]}
        >
          {title}
        </Text>
      </Animated.View>
    </Animated.View>
  )
}

// White words need something dark behind them on a bright picture.
function PictureShade() {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const shadeId = `parallax-shade-${useId().replaceAll(':', '')}`

  return (
    <View pointerEvents="none" style={looks.shade}>
      <Svg aria-hidden height="100%" width="100%">
        <Defs>
          <LinearGradient id={shadeId} x1="0" x2="0" y1="0" y2="1">
            <Stop
              offset="0"
              stopColor={design.viewerBackground}
              stopOpacity={0}
            />
            <Stop
              offset="0.55"
              stopColor={design.viewerBackground}
              stopOpacity={0.34}
            />
            <Stop
              offset="1"
              stopColor={design.viewerBackground}
              stopOpacity={0.66}
            />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${shadeId})`} height="100%" width="100%" />
      </Svg>
    </View>
  )
}

// An iPhone lets a page be pulled past its top. Android and the web don't, so
// there the finger or the mouse pulls the page itself. On the web only a mouse
// on the picture pulls: a finger belongs to the browser's own pull, and a mouse
// on the page selects its words.
function usePull(isMotionReduced: boolean) {
  const scrollTop = useRef(0)
  const fingerStart = useRef({ pageX: 0, pageY: 0 })
  const [pull] = useState(function createPull() {
    return new Animated.Value(0)
  })

  const canPull = Platform.OS != 'ios' && isMotionReduced == false

  // Only remembers the finger. A button on the page still gets its press.
  function rememberFinger(event: GestureResponderEvent) {
    const { nativeEvent } = event

    // A browser would select the words the mouse passes on its way down.
    if (isBrowserEvent(nativeEvent, 'mousedown')) {
      event.preventDefault()
    }

    fingerStart.current = {
      pageX: nativeEvent.pageX,
      pageY: nativeEvent.pageY,
    }

    return false
  }

  function claimPull({ nativeEvent }: GestureResponderEvent) {
    if (isBrowserEvent(nativeEvent, 'touchmove')) {
      return false
    }

    const movedDown = nativeEvent.pageY - fingerStart.current.pageY
    const movedAside = Math.abs(nativeEvent.pageX - fingerStart.current.pageX)
    const isPulledDown = movedDown > PULL_STARTS_AT && movedDown > movedAside

    return canPull && scrollTop.current <= 0 && isPulledDown
  }

  function followFinger({ nativeEvent }: GestureResponderEvent) {
    const movedDown = nativeEvent.pageY - fingerStart.current.pageY

    pull.setValue(resistHeaderPull(movedDown - PULL_STARTS_AT))
  }

  function keepPull() {
    return false
  }

  function letGo() {
    const springBack = Animated.spring(pull, {
      toValue: 0,
      speed: 13,
      bounciness: 3,
      useNativeDriver: canUseNativeDriver(),
    })

    springBack.start()
  }

  function rememberScroll(top: number) {
    scrollTop.current = top
  }

  const pullHandlers = {
    onStartShouldSetResponderCapture: rememberFinger,
    onMoveShouldSetResponderCapture: claimPull,
    onResponderMove: followFinger,
    onResponderRelease: letGo,
    onResponderTerminate: letGo,
    onResponderTerminationRequest: keepPull,
  }

  return { pull, pullHandlers, rememberScroll }
}

// React Native Web adds the name of the browser's event. A phone has none.
function isBrowserEvent(nativeEvent: object, eventName: string): boolean {
  return 'type' in nativeEvent && nativeEvent.type == eventName
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function fadeIn(
  travel: Animated.AnimatedInterpolation<number>,
  distances: number[],
) {
  return travel.interpolate({
    inputRange: distances,
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })
}

function fadeOut(
  travel: Animated.AnimatedInterpolation<number>,
  distances: number[],
) {
  return travel.interpolate({
    inputRange: distances,
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })
}

function pickTitleBottom(description: string | undefined): number {
  if (description == null) {
    return PAGE_PADDING - 4
  }

  return PAGE_PADDING + DESCRIPTION_LINE
}

const BAR_HEIGHT = 56
const BAR_PADDING = 10
const PAGE_PADDING = 20
const TITLE_LINE = 38
const DESCRIPTION_LINE = 20
const PULL_STARTS_AT = 4

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      flex: 1,
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    scroll: {
      flex: 1,
    },
    page: {
      flexGrow: 1,
    },
    layer: {
      ...StyleSheet.absoluteFill,
    },
    cut: {
      overflow: 'hidden',
    },
    picture: {
      flex: 1,
      overflow: 'hidden',
    },
    shade: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      height: '62%',
    },
    veil: {
      backgroundColor: design.background,
    },
    content: {
      flexGrow: 1,
      backgroundColor: design.background,
    },
    bar: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      backgroundColor: design.background,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    barEnds: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: BAR_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: BAR_PADDING,
    },
    title: {
      position: 'absolute',
      start: PAGE_PADDING,
      end: PAGE_PADDING,
      height: TITLE_LINE,
    },
    // A view holds the place, because a browser reads the start of a text from
    // its own words: an English title would stand left on a Hebrew page.
    titlePlace: {
      position: 'absolute',
      start: 0,
      maxWidth: '100%',
    },
    titleWords: {
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
      lineHeight: TITLE_LINE,
    },
    inkOnPicture: {
      color: design.viewerInk,
    },
    inkOnBar: {
      color: design.foreground,
    },
    descriptionPlace: {
      position: 'absolute',
      bottom: PAGE_PADDING - 4,
      start: PAGE_PADDING,
      end: PAGE_PADDING,
      alignItems: 'flex-start',
    },
    description: {
      color: design.viewerInk,
      fontSize: design.labelSize,
      lineHeight: DESCRIPTION_LINE,
      userSelect: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
