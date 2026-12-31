import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Text } from '../../words-and-labels/text/text'
import {
  type Crumb,
  EARLIER_PAGES_WIDTH,
  EarlierPages,
} from '../breadcrumb/earlier'
import { PageHeaderPicture } from './picture'
import {
  describePictureJourney,
  describeSeating,
  hasRoomForPicture,
  isSeated,
  type PicturePlace,
  readLeavingDistance,
  SEATED_PICTURE_HEIGHT,
} from './seats'

export interface PageHeaderAction {
  label: string
  onPress: () => void
}

interface MeasuredBox {
  x: number
  y: number
  width: number
  height: number
}

// Told in pixels from the top of the page.
export interface HeaderPlaces {
  picture: MeasuredBox | null
  titleEnd: number
  actionsEnd: number
}

interface PageHeaderBarProps {
  title: string
  crumbs: readonly Crumb[]
  onCrumbPress: (id: string) => void
  picture: ReactNode
  primaryAction: PageHeaderAction | null
  places: HeaderPlaces | null
  scrolledDown: Animated.Value
  frameWidth: number
  height: number
  topInset: number
}

const NOTHING_LEAVES = Number.MAX_SAFE_INTEGER

const nothingMeasured: HeaderPlaces = {
  picture: null,
  titleEnd: NOTHING_LEAVES,
  actionsEnd: NOTHING_LEAVES,
}

// At rest the bar shows the way back. On the way down it fills with what the
// page scrolls away.
export function PageHeaderBar({
  title,
  crumbs,
  onCrumbPress,
  picture,
  primaryAction,
  places,
  scrolledDown,
  frameWidth,
  height,
  topInset,
}: PageHeaderBarProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const {
    picture: pictureBox,
    titleEnd,
    actionsEnd,
  } = places ?? nothingMeasured
  const titleLeavesAt = readLeavingDistance(titleEnd, height)
  const actionLeavesAt = readLeavingDistance(actionsEnd, height)
  const isActionSeated = useIsSeated(scrolledDown, actionLeavesAt)
  const [actionWidth, setActionWidth] = useState(0)
  const pageAbove = crumbs.at(-2)

  let nameLeavesAt = titleLeavesAt
  let titleStart = BAR_PADDING
  let titleEndGap = BAR_PADDING
  let shownPicture = null

  if (pageAbove != null) {
    titleStart = EARLIER_PAGES_START + EARLIER_PAGES_WIDTH
  }

  let endGapWithAction = BAR_PADDING

  if (primaryAction != null) {
    endGapWithAction = BAR_PADDING + actionWidth + SEAT_GAP
  }

  // The title has the whole bar until the action arrives.
  if (isActionSeated) {
    titleEndGap = endGapWithAction
  }

  if (pictureBox != null && frameWidth > 0) {
    const place = turnToStart(pictureBox)
    const journey = describePictureJourney({
      picture: place,
      titleEnd,
      barHeight: height,
      seatStart: titleStart,
      seatTop: topInset + (height - topInset - SEATED_PICTURE_HEIGHT) / 2,
    })

    const startAfterPicture =
      titleStart + place.width * journey.smallestScale + SEAT_GAP
    const staysInBar = hasRoomForPicture({
      frameWidth,
      titleStart: startAfterPicture,
      titleEndGap: endGapWithAction,
    })

    nameLeavesAt = journey.distance

    if (staysInBar) {
      titleStart = startAfterPicture
    }

    shownPicture = (
      <PageHeaderPicture
        journey={journey}
        picture={picture}
        place={place}
        scrolledDown={scrolledDown}
        staysInBar={staysInBar}
      />
    )
  }

  // A measured x counts from the left. A start counts from where people begin.
  function turnToStart(box: MeasuredBox): PicturePlace {
    let start = box.x

    if (isRightToLeft) {
      start = frameWidth - box.x - box.width
    }

    return { start, top: box.y, width: box.width, height: box.height }
  }

  // The name is gone before the picture comes over the bar.
  const nameGoneAt = nameLeavesAt * 0.36
  const isNameGone = useIsSeated(scrolledDown, nameGoneAt)
  const nameOpacity = scrolledDown.interpolate({
    inputRange: [nameLeavesAt * 0.08, nameGoneAt],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })

  function rememberActionWidth(event: LayoutChangeEvent) {
    setActionWidth(event.nativeEvent.layout.width)
  }

  return (
    <>
      <View
        pointerEvents="box-none"
        style={[
          styles.bar,
          { height, paddingTop: topInset },
          pageAbove != null && styles.filledBar,
        ]}
      >
        <Seat
          leavesAt={titleLeavesAt}
          scrolledDown={scrolledDown}
          style={styles.plate}
        />

        {pageAbove != null && (
          <>
            <EarlierPages
              crumbs={crumbs}
              foldedCount={crumbs.length - 1}
              onCrumbPress={onCrumbPress}
            />
            <Animated.View
              {...describeHiding(isNameGone)}
              style={{ opacity: nameOpacity }}
            >
              <PageAbove crumb={pageAbove} onPress={onCrumbPress} />
            </Animated.View>
          </>
        )}

        <Seat
          leavesAt={titleLeavesAt}
          rises
          scrolledDown={scrolledDown}
          style={[
            styles.titleSeat,
            { top: topInset, start: titleStart, end: titleEndGap },
          ]}
        >
          <Text numberOfLines={2} style={styles.title}>
            {title}
          </Text>
        </Seat>

        {primaryAction != null && (
          <Seat
            leavesAt={actionLeavesAt}
            rises
            scrolledDown={scrolledDown}
            style={[styles.actionSeat, { top: topInset }]}
          >
            <View onLayout={rememberActionWidth}>
              <Button
                entrance="none"
                label={primaryAction.label}
                onPress={primaryAction.onPress}
                size="sm"
              />
            </View>
          </Seat>
        )}
      </View>

      {shownPicture}
    </>
  )
}

interface PageAboveProps {
  crumb: Crumb
  onPress: (id: string) => void
}

function PageAbove({ crumb, onPress }: PageAboveProps) {
  const styles = useStyles(createStyles)

  function goToPage() {
    onPress(crumb.id)
  }

  return (
    <Pressable accessibilityRole="link" onPress={goToPage}>
      {function showName({ pressed }) {
        return (
          <Text style={[styles.name, pressed && styles.namePressed]}>
            {crumb.label}
          </Text>
        )
      }}
    </Pressable>
  )
}

interface SeatProps {
  leavesAt: number
  scrolledDown: Animated.Value
  children?: ReactNode
  rises?: boolean
  style?: StyleProp<ViewStyle>
}

// Empty until its large twin has left the page.
function Seat({
  leavesAt,
  scrolledDown,
  children,
  rises = false,
  style,
}: SeatProps) {
  const isMotionReduced = useReducedMotion()
  const isTaken = useIsSeated(scrolledDown, leavesAt)
  const inputRange = describeSeating(leavesAt)

  const opacity = scrolledDown.interpolate({
    inputRange,
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })
  const translateY = scrolledDown.interpolate({
    inputRange,
    outputRange: [RISE, 0],
    extrapolate: 'clamp',
  })
  const isMoving = rises && isMotionReduced == false

  return (
    <Animated.View
      {...describeHiding(isTaken == false)}
      style={[style, { opacity }, isMoving && { transform: [{ translateY }] }]}
    >
      {children}
    </Animated.View>
  )
}

function useIsSeated(scrolledDown: Animated.Value, leavesAt: number): boolean {
  const [isTaken, setIsTaken] = useState(false)

  useEffect(
    function followScroll() {
      const listenerId = scrolledDown.addListener(function check({ value }) {
        setIsTaken(isSeated(value, leavesAt))
      })

      return function stopFollowing() {
        scrolledDown.removeListener(listenerId)
      }
    },
    [leavesAt, scrolledDown],
  )

  return isTaken
}

// What can't be seen can't be pressed, reached with the keys or read aloud.
function describeHiding(isHidden: boolean) {
  if (isHidden) {
    return {
      accessibilityElementsHidden: true,
      'aria-hidden': true,
      importantForAccessibility: 'no-hide-descendants',
      inert: true,
      pointerEvents: 'none',
    } as const
  }

  return {
    accessibilityElementsHidden: false,
    'aria-hidden': false,
    importantForAccessibility: 'auto',
    pointerEvents: 'box-none',
  } as const
}

const BAR_PADDING = 20
// The pile then stands at the same edge as the page's words.
const EARLIER_PAGES_START = 14
const SEAT_GAP = 10
const RISE = 10

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bar: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: EARLIER_PAGES_START,
    },
    filledBar: {
      backgroundColor: design.background,
    },
    // Without a way back there is no bar until the title needs one.
    plate: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderBottomWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    name: {
      paddingHorizontal: design.captionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 44,
    },
    namePressed: {
      color: design.foreground,
    },
    titleSeat: {
      position: 'absolute',
      bottom: 0,
      justifyContent: 'center',
    },
    actionSeat: {
      position: 'absolute',
      end: BAR_PADDING,
      bottom: 0,
      justifyContent: 'center',
    },
    // Two lines fit into the bar, so the action does not cut the title.
    title: {
      color: design.foreground,
      fontSize: design.bodySize - 1,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 19,
    },
  })

  return styles
}

prepareStyles(createStyles)
