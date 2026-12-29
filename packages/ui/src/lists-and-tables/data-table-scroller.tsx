import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from 'react-native'
import { canUseNativeDriver } from '../device/native-driver'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { EdgeShade, PinnedShade } from './data-table-edge'

export interface TablePlace {
  scrolledDown: number
  visibleHeight: number
}

export interface DataTableScrollerProps {
  header: ReactNode
  rows: ReactNode
  // Below the last row, always in sight from side to side.
  after: ReactNode
  headerHeight: number
  rowsHeight: number
  rowsWidth: number
  pinnedWidth: number
  mostHeight: number | null
  // Changes with the search, the filters and the sorting. A list that is new
  // to the reader begins at its top.
  listKey: string
  onPlaceChange: (place: TablePlace) => void
}

export interface DataTableSlotProps {
  children: ReactNode
  width: number
  grows: boolean
  isPinned: boolean
  start: number
}

interface SidewaysScroll {
  // How far a pinned column goes back to stay in its place.
  pinnedShift: Animated.Value | ReturnType<typeof Animated.subtract>
  isScrolled: boolean
}

const RESTING_SCROLL: SidewaysScroll = {
  pinnedShift: new Animated.Value(0),
  isScrolled: false,
}

const sharedSidewaysScroll = createContext(RESTING_SCROLL)

export function useIsScrolledSideways(): boolean {
  return useContext(sharedSidewaysScroll).isScrolled
}

// A phone can only scroll one way at a time, so the rows scroll down inside a
// table that scrolls to the side.
export function DataTableScroller({
  header,
  rows,
  after,
  headerHeight,
  rowsHeight,
  rowsWidth,
  pinnedWidth,
  mostHeight,
  listKey,
  onPlaceChange,
}: DataTableScrollerProps) {
  const isRightToLeft = useRightToLeft()
  const rowsRef = useRef<ScrollViewInstance | null>(null)
  const [tableWidth, setTableWidth] = useState(0)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isAtEnd, setIsAtEnd] = useState(false)
  const [scrolledSideways] = useState(function createSidewaysScroll() {
    return new Animated.Value(0)
  })

  const wholeWidth = Math.max(rowsWidth, tableWidth)
  let restingPlace = 0

  // Right to left, a phone counts from the far end.
  if (isRightToLeft) {
    restingPlace = wholeWidth - tableWidth
  }

  // The same object while nobody scrolls sideways, so no row is drawn again.
  const sidewaysScroll = useMemo(
    function describeSidewaysScroll() {
      const pinnedShift = Animated.subtract(scrolledSideways, restingPlace)

      return { pinnedShift, isScrolled }
    },
    [isScrolled, restingPlace, scrolledSideways],
  )

  useEffect(
    function startAtTheTop() {
      if (listKey != '') {
        rowsRef.current?.scrollTo({ y: 0, animated: false })
      }
    },
    [listKey],
  )

  function measureTable(event: LayoutChangeEvent) {
    setTableWidth(event.nativeEvent.layout.width)
  }

  function followSideways(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const distance = Math.abs(event.nativeEvent.contentOffset.x - restingPlace)

    setIsScrolled(distance > 1)
    setIsAtEnd(wholeWidth - tableWidth - distance < 1)
  }

  function followDown({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) {
    onPlaceChange({
      scrolledDown: nativeEvent.contentOffset.y,
      visibleHeight: nativeEvent.layoutMeasurement.height,
    })
  }

  const isCutOff = tableWidth > 0 && rowsWidth > tableWidth
  const hasMore = isCutOff && isAtEnd == false && rowsHeight > 0
  let rowsRoom = null

  if (mostHeight != null) {
    rowsRoom = { maxHeight: mostHeight - headerHeight }
  }

  return (
    <sharedSidewaysScroll.Provider value={sidewaysScroll}>
      <Animated.ScrollView
        bounces={false}
        horizontal
        // The panels of the columns belong to this row, so without it the first
        // press on their buttons would only close the keyboard.
        keyboardShouldPersistTaps="handled"
        onLayout={measureTable}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrolledSideways } } }],
          { listener: followSideways, useNativeDriver: canUseNativeDriver() },
        )}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={rowsWidth > tableWidth}
        style={looks.scroller}
      >
        <View style={{ width: wholeWidth }}>
          {header}

          <ScrollView
            // A swipe over a short table scrolls the page around it.
            alwaysBounceVertical={false}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            onScroll={followDown}
            ref={rowsRef}
            scrollEnabled={mostHeight != null}
            scrollEventThrottle={16}
            style={[looks.scroller, rowsRoom]}
          >
            <View style={{ height: rowsHeight }}>{rows}</View>

            <Animated.View
              style={{
                width: tableWidth,
                transform: [{ translateX: sidewaysScroll.pinnedShift }],
              }}
            >
              {after}
            </Animated.View>
          </ScrollView>
        </View>
      </Animated.ScrollView>

      {isScrolled && <PinnedShade pinnedWidth={pinnedWidth} />}
      {hasMore && <EdgeShade />}
    </sharedSidewaysScroll.Provider>
  )
}

export function DataTableSlot({
  children,
  width,
  grows,
  isPinned,
}: DataTableSlotProps) {
  const { pinnedShift } = useContext(sharedSidewaysScroll)
  // With flexBasis a phone keeps the first width, also after a change.
  const widthLook = { width, flexGrow: Number(grows) * width }

  if (isPinned == false) {
    return <View style={[looks.slot, widthLook]}>{children}</View>
  }

  return (
    <Animated.View
      style={[
        looks.slot,
        looks.pinnedSlot,
        widthLook,
        { transform: [{ translateX: pinnedShift }] },
      ]}
    >
      {children}
    </Animated.View>
  )
}

const looks = StyleSheet.create({
  // As high as its rows. By itself it takes all the room there is.
  scroller: {
    flexGrow: 0,
  },
  slot: {
    flexShrink: 0,
  },
  pinnedSlot: {
    zIndex: 1,
  },
})
