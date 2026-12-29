import {
  type CSSProperties,
  createContext,
  useContext,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { EdgeShade, PinnedShade } from './data-table-edge'
import type {
  DataTableScrollerProps,
  DataTableSlotProps,
} from './data-table-scroller'

// The little of a browser element that this file reads.
interface ScrollingElement {
  scrollTop: number
  scrollLeft: number
  clientHeight: number
  clientWidth: number
  scrollTo: (place: { top: number; behavior: 'instant' }) => void
}

declare const ResizeObserver: {
  new (
    listener: () => void,
  ): { observe: (element: ScrollingElement) => void; disconnect: () => void }
}

const sharedSidewaysScroll = createContext(false)

export function useIsScrolledSideways(): boolean {
  return useContext(sharedSidewaysScroll)
}

// A browser keeps headings and columns in place by itself, without a delay.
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
  const scrollerRef = useRef<(HTMLDivElement & ScrollingElement) | null>(null)
  const [tableWidth, setTableWidth] = useState<number | undefined>()
  const [isScrolled, setIsScrolled] = useState(false)
  const [hasMore, setHasMore] = useState(false)

  function followPlace() {
    const scroller = scrollerRef.current

    if (scroller == null) {
      return
    }

    setTableWidth(scroller.clientWidth)

    // Right to left, the distance is below zero.
    const distance = Math.abs(scroller.scrollLeft)

    setIsScrolled(distance > 1)
    setHasMore(rowsWidth - scroller.clientWidth - distance > 1)
    onPlaceChange({
      scrolledDown: scroller.scrollTop,
      visibleHeight: scroller.clientHeight - headerHeight,
    })
  }

  const followNewSize = useEffectEvent(followPlace)

  // biome-ignore lint/correctness/useExhaustiveDependencies: a wider or hidden column also changes what is cut off
  useLayoutEffect(
    function followSize() {
      const scroller = scrollerRef.current

      if (scroller == null) {
        return
      }

      const sizes = new ResizeObserver(function readNewSize() {
        followNewSize()
      })

      sizes.observe(scroller)

      return function stopFollowing() {
        sizes.disconnect()
      }
    },
    [rowsWidth],
  )

  useLayoutEffect(
    function startAtTheTop() {
      if (listKey != '') {
        scrollerRef.current?.scrollTo({ top: 0, behavior: 'instant' })
      }
    },
    [listKey],
  )

  const scrollerLook: CSSProperties = {
    ...looks.scroller,
    // A cell that gets the focus never hides below the headings or behind the
    // pinned columns.
    scrollPaddingInlineStart: pinnedWidth,
    scrollPaddingTop: headerHeight,
  }

  if (mostHeight != null) {
    scrollerLook.maxHeight = mostHeight
  }

  const contentLook = { ...looks.content, minWidth: rowsWidth }
  const rowsLook = { ...looks.content, height: rowsHeight }
  const afterLook = { ...looks.after, width: tableWidth }

  return (
    <sharedSidewaysScroll.Provider value={isScrolled}>
      <div
        onScroll={followPlace}
        ref={scrollerRef}
        role="presentation"
        style={scrollerLook}
      >
        <div style={contentLook}>
          <div style={looks.header}>{header}</div>
          <div style={rowsLook}>{rows}</div>
          <div style={afterLook}>{after}</div>
        </div>
      </div>

      {isScrolled && <PinnedShade pinnedWidth={pinnedWidth} />}
      {hasMore && rowsHeight > 0 && <EdgeShade />}
    </sharedSidewaysScroll.Provider>
  )
}

export function DataTableSlot({
  children,
  width,
  grows,
  isPinned,
  start,
}: DataTableSlotProps) {
  const slotLook = {
    ...looks.slot,
    flexBasis: width,
    flexGrow: Number(grows) * width,
  }

  if (isPinned == false) {
    return <div style={slotLook}>{children}</div>
  }

  const pinnedLook = {
    ...looks.pinned,
    ...slotLook,
    insetInlineStart: start,
  }

  return <div style={pinnedLook}>{children}</div>
}

// React Native's styles have no sticky, so these are the browser's own.
const looks = {
  scroller: {
    // At 110% or 150% zoom a hair of the rows would show above the headings.
    clipPath: 'inset(1px 0 0 0)',
    overflow: 'auto',
    overscrollBehaviorX: 'contain',
    position: 'relative',
  },
  content: {
    position: 'relative',
  },
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 3,
  },
  after: {
    insetInlineStart: 0,
    position: 'sticky',
  },
  slot: {
    display: 'flex',
    flexShrink: 0,
    minWidth: 0,
  },
  pinned: {
    position: 'sticky',
    zIndex: 1,
  },
} satisfies Record<string, CSSProperties>
