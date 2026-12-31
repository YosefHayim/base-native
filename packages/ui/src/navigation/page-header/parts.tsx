import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import type { Crumb } from '../breadcrumb/earlier'
import { type HeaderPlaces, type PageHeaderAction, PageHeaderBar } from './bar'

export interface PageHeaderScroll {
  scrolledDown: Animated.Value
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
}

export interface PageHeaderProps {
  title: string
  description?: string
  // A photo, a map or a drawing that fills the place it gets.
  picture?: ReactNode
  // From the first page to this one, so the last is where people are.
  crumbs?: readonly Crumb[]
  onCrumbPress?: (id: string) => void
  primaryLabel?: string
  onPrimaryPress?: () => void
  secondaryLabel?: string
  onSecondaryPress?: () => void
  // The page. With it the header holds the scrolling and folds into a bar.
  children?: ReactNode
  // For a page that scrolls by itself, such as a FlatList.
  scroll?: PageHeaderScroll
  topInset?: number
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The header draws its top. Your own list says where it stands: first.
const DrawnTop = createContext<ReactNode>(null)

export function PageHeaderTop() {
  return useContext(DrawnTop)
}

export function usePageHeaderScroll(): PageHeaderScroll {
  const scrolledDown = useAnimatedValue(0)

  function onScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    scrolledDown.setValue(nativeEvent.contentOffset.y)
  }

  return { scrolledDown, onScroll }
}

export function pickAction(
  label: string | undefined,
  onPress: () => void = ignorePress,
): PageHeaderAction | null {
  if (label == null) {
    return null
  }

  return { label, onPress }
}

function ignorePress() {}

// What the header measures and follows while a page scrolls under it.
export function useFolding(scroll: PageHeaderScroll | undefined) {
  const isMotionReduced = useReducedMotion()
  const ownScroll = usePageHeaderScroll()
  const { scrolledDown } = scroll ?? ownScroll
  const [frameWidth, setFrameWidth] = useState(0)
  const [places, setPlaces] = useState<HeaderPlaces | null>(null)

  const isPictureTravelling =
    isMotionReduced == false && places?.picture != null && frameWidth > 0

  function rememberWidth(event: LayoutChangeEvent) {
    setFrameWidth(event.nativeEvent.layout.width)
  }

  return {
    scrolledDown,
    frameWidth,
    places,
    setPlaces,
    isPictureTravelling,
    rememberWidth,
  }
}

interface FoldingPageProps {
  header: PageHeaderProps
  folding: ReturnType<typeof useFolding>
  // The large top of the header, which scrolls away.
  top: ReactNode
  barHeight: number
  primaryAction: PageHeaderAction | null
  frameStyle: StyleProp<ViewStyle>
  pageStyle: StyleProp<ViewStyle>
}

// The page scrolls under a bar that the header folds into.
export function FoldingPage({
  header,
  folding,
  top,
  barHeight,
  primaryAction,
  frameStyle,
  pageStyle,
}: FoldingPageProps) {
  const {
    title,
    picture,
    crumbs = [],
    onCrumbPress = ignorePress,
    children,
    scroll,
    topInset = 0,
    entrance,
  } = header

  function showPage() {
    if (scroll != null) {
      return (
        <DrawnTop value={top}>
          <View style={pageStyle}>{children}</View>
        </DrawnTop>
      )
    }

    const followScroll = Animated.event(
      [{ nativeEvent: { contentOffset: { y: folding.scrolledDown } } }],
      { useNativeDriver: canUseNativeDriver() },
    )

    return (
      <Animated.ScrollView
        onScroll={followScroll}
        scrollEventThrottle={16}
        style={pageStyle}
      >
        {top}
        {children}
      </Animated.ScrollView>
    )
  }

  return (
    <Entrance preset={entrance} style={frameStyle}>
      <View onLayout={folding.rememberWidth} style={pageStyle}>
        {showPage()}

        <PageHeaderBar
          crumbs={crumbs}
          frameWidth={folding.frameWidth}
          height={barHeight}
          onCrumbPress={onCrumbPress}
          picture={picture}
          places={folding.places}
          primaryAction={primaryAction}
          scrolledDown={folding.scrolledDown}
          title={title}
          topInset={topInset}
        />
      </View>
    </Entrance>
  )
}

interface MeasuredBox {
  x: number
  y: number
  width: number
  height: number
}

// Tells the bar where the picture, the title and the buttons of the top are.
export function useMeasuredPlaces(
  hasPicture: boolean,
  onMeasure: ((places: HeaderPlaces) => void) | undefined,
) {
  const [pictureBox, setPictureBox] = useState<MeasuredBox | null>(null)
  const [wordsBox, setWordsBox] = useState<MeasuredBox | null>(null)
  const [titleBox, setTitleBox] = useState<MeasuredBox | null>(null)

  useEffect(
    function tellPlaces() {
      if (onMeasure == null || wordsBox == null || titleBox == null) {
        return
      }

      const measuredPlaces: HeaderPlaces = {
        picture: null,
        titleEnd: wordsBox.y + titleBox.y + titleBox.height,
        actionsEnd: wordsBox.y + wordsBox.height,
      }

      if (hasPicture) {
        measuredPlaces.picture = pictureBox
      }

      onMeasure(measuredPlaces)
    },
    [hasPicture, onMeasure, pictureBox, titleBox, wordsBox],
  )

  function rememberPicture(event: LayoutChangeEvent) {
    setPictureBox(event.nativeEvent.layout)
  }

  function rememberWords(event: LayoutChangeEvent) {
    setWordsBox(event.nativeEvent.layout)
  }

  function rememberTitle(event: LayoutChangeEvent) {
    setTitleBox(event.nativeEvent.layout)
  }

  return { rememberPicture, rememberWords, rememberTitle }
}
