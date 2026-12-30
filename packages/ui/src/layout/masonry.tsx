import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'
import {
  isNearWindow,
  type MasonryColumns,
  type Place,
  placeBlocks,
  readColumnCount,
} from './masonry-layout'

export type { MasonryColumns }

export interface MasonryItem {
  id: string
  // Width divided by height. Without it the thing is measured once drawn.
  ratio?: number
  // Shown on the plain card drawn when there is no renderItem.
  title?: string
}

interface MasonryProps<Item extends MasonryItem> {
  items: readonly Item[]
  renderItem?: (item: Item) => ReactNode
  columns?: MasonryColumns
  gap?: number
  // With a height the list scrolls by itself and draws only what is near.
  scrollHeight?: number
  // Keeps about the right height free until the real width is known.
  defaultWidth?: number
  label?: string
  style?: StyleProp<ViewStyle>
}

const DEFAULT_COLUMNS = { minWidth: 140 }
const MOVE_MILLISECONDS = 320

export function Masonry<Item extends MasonryItem>({
  items,
  renderItem,
  columns = DEFAULT_COLUMNS,
  gap = 10,
  scrollHeight,
  defaultWidth = 320,
  label,
  style,
}: MasonryProps<Item>) {
  const styles = useStyles(createStyles)
  const [width, setWidth] = useState(defaultWidth)
  const [isWidthKnown, setIsWidthKnown] = useState(false)
  const [hasAppeared, setHasAppeared] = useState(false)
  const [scrolledBy, setScrolledBy] = useState(0)
  const [measuredSizes, setMeasuredSizes] = useState(function startSizes() {
    return new Map<string, MeasuredSize>()
  })
  const [firstIds] = useState(function rememberFirstIds() {
    return new Set(
      items.map(function readId(item) {
        return item.id
      }),
    )
  })

  const columnCount = readColumnCount({ columns, width, gap })
  const columnWidth = (width - gap * (columnCount - 1)) / columnCount

  function readHeight(item: Item) {
    if (item.ratio != null && item.ratio > 0) {
      return columnWidth / item.ratio
    }

    return measuredSizes.get(item.id)?.height ?? 0
  }

  const isArranged = items.every(function hasRightHeight(item) {
    const measuredAt = measuredSizes.get(item.id)?.columnWidth

    return needsMeasuring(item) == false || measuredAt == columnWidth
  })

  // Shown only once arranged for the real width, so nobody sees it shift.
  if (isWidthKnown && isArranged && hasAppeared == false) {
    setHasAppeared(true)
  }

  const blocks = items.map(function toBlock(item) {
    return { id: item.id, height: readHeight(item) }
  })
  const { places, height } = placeBlocks(blocks, {
    columnCount,
    columnWidth,
    gap,
  })

  function handleLayout(event: LayoutChangeEvent) {
    const measuredWidth = event.nativeEvent.layout.width

    if (measuredWidth > 0) {
      setWidth(measuredWidth)
      setIsWidthKnown(true)
    }
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setScrolledBy(event.nativeEvent.contentOffset.y)
  }

  function keepSize(itemId: string, size: MeasuredSize) {
    setMeasuredSizes(function addSize(sizes) {
      const known = sizes.get(itemId)

      if (
        known?.height == size.height &&
        known.columnWidth == size.columnWidth
      ) {
        return sizes
      }

      return new Map(sizes).set(itemId, size)
    })
  }

  function drawContent(item: Item) {
    if (renderItem != null) {
      return renderItem(item)
    }

    return (
      <View style={styles.plainCard}>
        <Text style={styles.plainTitle}>{item.title}</Text>
      </View>
    )
  }

  function drawItem(item: Item, position: number) {
    const place = places[position]

    if (place == null) {
      return null
    }

    const isMeasuring = needsMeasuring(item)
    const isWaiting = isMeasuring && !measuredSizes.has(item.id)

    const isHeightSure = !isMeasuring || (hasAppeared && !isWaiting)

    if (
      scrollHeight != null &&
      isHeightSure &&
      !isNearWindow(place, { scrolledBy, windowHeight: scrollHeight })
    ) {
      return null
    }

    return (
      <Cell
        columnWidth={columnWidth}
        isLate={!firstIds.has(item.id)}
        isMeasuring={isMeasuring}
        isSeen={hasAppeared && !isWaiting}
        isWaiting={isWaiting}
        key={item.id}
        place={place}
        onMeasure={keepSize}
      >
        {drawContent(item)}
      </Cell>
    )
  }

  const board = (
    <View
      accessibilityLabel={label}
      role="list"
      style={[{ height }, !hasAppeared && fixedLooks.waiting]}
      onLayout={handleLayout}
    >
      {items.map(drawItem)}
    </View>
  )

  if (scrollHeight == null) {
    return <View style={style}>{board}</View>
  }

  return (
    <ScrollView
      nestedScrollEnabled
      scrollEventThrottle={32}
      style={[{ height: scrollHeight }, style]}
      onScroll={handleScroll}
    >
      {board}
    </ScrollView>
  )
}

function needsMeasuring(item: MasonryItem) {
  return item.ratio == null || item.ratio <= 0
}

// A height is true only for the column width it was measured in.
interface MeasuredSize {
  height: number
  columnWidth: number
}

interface CellProps {
  children: ReactNode
  place: Place
  columnWidth: number
  isMeasuring: boolean
  isWaiting: boolean
  isSeen: boolean
  // Added after the first picture, so it fades in.
  isLate: boolean
  onMeasure: (itemId: string, size: MeasuredSize) => void
}

// One thing at its place. It glides when the order around it changes.
function Cell({
  children,
  place,
  columnWidth,
  isMeasuring,
  isWaiting,
  isSeen,
  isLate,
  onMeasure,
}: CellProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const drawnWidth = useRef(columnWidth)
  const wasSeen = useRef(false)
  const [corner] = useState(function startCorner() {
    return new Animated.ValueXY({ x: place.x, y: place.y })
  })
  const presence = useAnimatedValue(Number(!isLate))

  useLayoutEffect(
    function moveToThePlace() {
      // A resize is not a change of order, so nothing glides then.
      const isResized = drawnWidth.current != columnWidth
      const glides = wasSeen.current && !isResized && !isMotionReduced

      drawnWidth.current = columnWidth
      wasSeen.current = isSeen

      if (glides == false) {
        corner.setValue({ x: place.x, y: place.y })
        return
      }

      const gliding = Animated.timing(corner, {
        toValue: { x: place.x, y: place.y },
        duration: MOVE_MILLISECONDS * timeScale,
        useNativeDriver: false,
      })

      gliding.start()

      return function stopGliding() {
        gliding.stop()
      }
    },
    [place.x, place.y, columnWidth, isSeen, isMotionReduced, corner, timeScale],
  )

  useEffect(
    function fadeIn() {
      if (isWaiting) {
        return
      }

      const fading = Animated.timing(presence, {
        toValue: 1,
        duration: MOVE_MILLISECONDS * timeScale,
        useNativeDriver: false,
      })

      fading.start()

      return function stopFading() {
        fading.stop()
      }
    },
    [isWaiting, presence, timeScale],
  )

  function handleLayout(event: LayoutChangeEvent) {
    if (isMeasuring) {
      const { height } = event.nativeEvent.layout

      onMeasure(place.id, { height, columnWidth })
    }
  }

  const where = { start: corner.x, top: corner.y, opacity: presence }
  const size = { width: columnWidth }
  const fixedHeight = { height: place.height }

  return (
    <Animated.View
      role="listitem"
      style={[
        fixedLooks.cell,
        size,
        !isMeasuring && fixedHeight,
        where,
        isWaiting && fixedLooks.waiting,
      ]}
      onLayout={handleLayout}
    >
      {children}
    </Animated.View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plainCard: {
      flex: 1,
      minHeight: 56,
      justifyContent: 'flex-end',
      padding: 12,
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    plainTitle: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
    },
  })

  return styles
}

const fixedLooks = StyleSheet.create({
  cell: {
    position: 'absolute',
  },
  waiting: {
    opacity: 0,
  },
})

prepareStyles(createStyles)
