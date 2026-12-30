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
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { Breadcrumb } from './breadcrumb'
import type { Crumb } from './breadcrumb-earlier'
import {
  type HeaderPlaces,
  type PageHeaderAction,
  PageHeaderBar,
} from './page-header-bar'

export interface PageHeaderScroll {
  scrolledDown: Animated.Value
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
}

interface PageHeaderProps {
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

function ignorePress() {}

const noCrumbs: readonly Crumb[] = []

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

export function PageHeader({
  title,
  description,
  picture,
  crumbs = noCrumbs,
  onCrumbPress = ignorePress,
  primaryLabel,
  onPrimaryPress = ignorePress,
  secondaryLabel,
  onSecondaryPress = ignorePress,
  children,
  scroll,
  topInset = 0,
  style,
  entrance,
}: PageHeaderProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const ownScroll = usePageHeaderScroll()
  const { scrolledDown } = scroll ?? ownScroll
  const [frameWidth, setFrameWidth] = useState(0)
  const [places, setPlaces] = useState<HeaderPlaces | null>(null)

  const hasTrail = crumbs.length > 1
  const primaryAction = pickAction(primaryLabel, onPrimaryPress)
  const secondaryAction = pickAction(secondaryLabel, onSecondaryPress)

  const topWords = {
    title,
    description,
    primaryAction,
    secondaryAction,
  }

  if (children == null) {
    return (
      <Entrance preset={entrance} style={[styles.still, style]}>
        {hasTrail && (
          <Breadcrumb
            crumbs={crumbs}
            entrance="none"
            onCrumbPress={onCrumbPress}
            style={styles.trail}
          />
        )}
        <HeaderTop
          {...topWords}
          paddingTop={pickStillPadding(hasTrail)}
          picture={picture}
        />
      </Entrance>
    )
  }

  const barHeight = BAR_HEIGHT + topInset
  const isPictureTravelling =
    isMotionReduced == false && places?.picture != null && frameWidth > 0
  let paddingTop = topInset + PAGE_PADDING

  if (hasTrail) {
    paddingTop = barHeight + BAR_GAP
  }

  const top = (
    <HeaderTop
      {...topWords}
      isPictureGone={isPictureTravelling}
      onMeasure={setPlaces}
      paddingTop={paddingTop}
      picture={picture}
    />
  )

  function rememberWidth(event: LayoutChangeEvent) {
    setFrameWidth(event.nativeEvent.layout.width)
  }

  function showPage() {
    if (scroll != null) {
      return (
        <DrawnTop value={top}>
          <View style={styles.page}>{children}</View>
        </DrawnTop>
      )
    }

    const followScroll = Animated.event(
      [{ nativeEvent: { contentOffset: { y: scrolledDown } } }],
      { useNativeDriver: canUseNativeDriver() },
    )

    return (
      <Animated.ScrollView
        onScroll={followScroll}
        scrollEventThrottle={16}
        style={styles.page}
      >
        {top}
        {children}
      </Animated.ScrollView>
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View onLayout={rememberWidth} style={styles.page}>
        {showPage()}

        <PageHeaderBar
          crumbs={crumbs}
          frameWidth={frameWidth}
          height={barHeight}
          onCrumbPress={onCrumbPress}
          picture={picture}
          places={places}
          primaryAction={primaryAction}
          scrolledDown={scrolledDown}
          title={title}
          topInset={topInset}
        />
      </View>
    </Entrance>
  )
}

function pickAction(
  label: string | undefined,
  onPress: () => void,
): PageHeaderAction | null {
  if (label == null) {
    return null
  }

  return { label, onPress }
}

function pickStillPadding(hasTrail: boolean): number {
  if (hasTrail) {
    return BAR_GAP
  }

  return PAGE_PADDING
}

interface HeaderTopProps {
  title: string
  description: string | undefined
  picture: ReactNode
  primaryAction: PageHeaderAction | null
  secondaryAction: PageHeaderAction | null
  paddingTop: number
  // The picture on its way to the bar is drawn over the page, not in it.
  isPictureGone?: boolean
  onMeasure?: (places: HeaderPlaces) => void
}

interface MeasuredBox {
  x: number
  y: number
  width: number
  height: number
}

// A phone shows the picture above the words. With more room they stand side by
// side, and nobody has to choose a layout for that.
function HeaderTop({
  title,
  description,
  picture,
  primaryAction,
  secondaryAction,
  paddingTop,
  isPictureGone = false,
  onMeasure,
}: HeaderTopProps) {
  const styles = useStyles(createStyles)
  const [pictureBox, setPictureBox] = useState<MeasuredBox | null>(null)
  const [wordsBox, setWordsBox] = useState<MeasuredBox | null>(null)
  const [titleBox, setTitleBox] = useState<MeasuredBox | null>(null)
  const hasPicture = picture != null
  const hasActions = primaryAction != null || secondaryAction != null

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

  return (
    <View style={[styles.top, { paddingTop }]}>
      {hasPicture && (
        <View onLayout={rememberPicture} style={styles.picturePlace}>
          {isPictureGone == false && (
            <View style={styles.picture}>{picture}</View>
          )}
        </View>
      )}

      <View onLayout={rememberWords} style={styles.words}>
        <Text
          accessibilityRole="header"
          onLayout={rememberTitle}
          style={styles.title}
        >
          {title}
        </Text>

        {description != null && (
          <Text style={styles.description}>{description}</Text>
        )}

        {hasActions && (
          <View style={styles.actions}>
            {primaryAction != null && (
              <Button
                entrance="none"
                label={primaryAction.label}
                onPress={primaryAction.onPress}
                size="lg"
                style={styles.mainAction}
              />
            )}
            {secondaryAction != null && (
              <Button
                entrance="none"
                label={secondaryAction.label}
                onPress={secondaryAction.onPress}
                size="lg"
                variant="secondary"
              />
            )}
          </View>
        )}
      </View>
    </View>
  )
}

const BAR_HEIGHT = 52
const BAR_GAP = 8
const PAGE_PADDING = 20
const PICTURE_SHAPE = 16 / 10
// With less room than both together, the words go under the picture.
const LEAST_PICTURE_WIDTH = 240
const LEAST_WORDS_WIDTH = 280
// Beside the picture, the words take nearly all the room that is left.
const WORDS_GROW = 6

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    still: {
      alignSelf: 'stretch',
      backgroundColor: design.background,
    },
    trail: {
      marginTop: BAR_GAP,
      marginHorizontal: PAGE_PADDING,
    },
    // Fills its place, and still listens to a height in your own style.
    frame: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 'auto',
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    page: {
      flex: 1,
    },
    top: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 28,
      rowGap: 20,
      paddingHorizontal: PAGE_PADDING,
      paddingBottom: 24,
    },
    picturePlace: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: LEAST_PICTURE_WIDTH,
      aspectRatio: PICTURE_SHAPE,
    },
    picture: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    words: {
      flexGrow: WORDS_GROW,
      flexShrink: 1,
      flexBasis: LEAST_WORDS_WIDTH,
      minWidth: 0,
    },
    title: {
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '700',
      letterSpacing: -0.7,
      lineHeight: design.pageTitleSize * 1.15,
    },
    description: {
      marginTop: 6,
      color: design.mutedForeground,
      fontSize: design.bodySize,
      lineHeight: design.bodySize * 1.45,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
      marginTop: 18,
    },
    mainAction: {
      flexGrow: 1,
      maxWidth: 320,
    },
  })

  return styles
}

prepareStyles(createStyles)
