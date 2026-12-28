import { useState, useSyncExternalStore } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ViewInstance,
} from 'react-native'

import {
  findSectionAt,
  isWorthAWayBack,
  measureSections,
  type ReadSection,
  readScrollShare,
  type SectionPlace,
} from './scroll-progress-rules'

export interface ReadingNow {
  // False until the text is on the screen. No sections means nothing yet.
  isMeasured: boolean
  sections: readonly ReadSection[]
  // The section someone reads now.
  sectionId: string | null
  percent: number
  // Where someone read before the last far jump, 0 to 1.
  wayBackShare: number | null
}

// A ScrollView has the first one, a FlatList the second.
interface ScrollingView {
  scrollTo?: (place: { y: number; animated: boolean }) => void
  scrollToOffset?: (place: { offset: number; animated: boolean }) => void
}

interface Jump {
  top: number
  isAnimated: boolean
}

export type ScrollProgressTrack = ReturnType<typeof createScrollProgressTrack>

// Room above a section that was jumped to.
const JUMP_GAP = 8

const NOTHING_READ: ReadingNow = {
  isMeasured: false,
  sections: [],
  sectionId: null,
  percent: 0,
  wayBackShare: null,
}

// Knows how far someone read. It tells only the line and the ring, so a scroll
// never draws the text again.
export function useScrollProgress(): ScrollProgressTrack {
  const [track] = useState(createScrollProgressTrack)

  return track
}

export function useReadingNow(track: ScrollProgressTrack): ReadingNow {
  return useSyncExternalStore(
    track.subscribe,
    track.readNow,
    readNothingInBuiltPage,
  )
}

function readNothingInBuiltPage() {
  return NOTHING_READ
}

export function createScrollProgressTrack() {
  const share = new Animated.Value(0)
  const listeners = new Set<() => void>()
  const sectionViews = new Map<string, { title: string; view: ViewInstance }>()
  const sectionPlaces = new Map<string, SectionPlace>()

  let now = NOTHING_READ
  let hasLeftWayBack = false
  let scroller: ScrollingView | null = null
  let page: ViewInstance | null = null
  let scrolled = 0
  let contentLength = 0
  let windowLength = 0
  let wayBack: number | null = null
  // The section of the last jump. Near the end it can't reach the top of the
  // window, and is still the one that was asked for.
  let chosen: { id: string; top: number; nearest: number } | null = null

  function readPage() {
    return {
      contentLength,
      windowLength,
      sections: [...sectionPlaces.values()],
    }
  }

  function readShareAt(place: number) {
    return readScrollShare({ ...readPage(), scrolled: place })
  }

  function refresh() {
    const readShare = readShareAt(scrolled)
    const measured = measureSections(readPage())
    let sections = now.sections

    // The same list as before, so the pieces of the line stay as they are.
    if (JSON.stringify(sections) != JSON.stringify(measured)) {
      sections = measured
    }

    // Where sections were announced, their places come a moment after the text.
    const isMeasured =
      contentLength > 0 && sectionPlaces.size >= sectionViews.size

    const next: ReadingNow = {
      isMeasured,
      sections,
      sectionId: chosen?.id ?? findSectionAt(sections, readShare),
      percent: Math.round(readShare * 100),
      wayBackShare: null,
    }

    if (wayBack != null) {
      next.wayBackShare = readShareAt(wayBack)
    }

    share.setValue(readShare)

    const isSame =
      next.isMeasured == now.isMeasured &&
      next.sections == now.sections &&
      next.sectionId == now.sectionId &&
      next.percent == now.percent &&
      next.wayBackShare == now.wayBackShare

    if (isSame) {
      return
    }

    now = next

    for (const tellListener of listeners) {
      tellListener()
    }
  }

  function measureSection(id: string) {
    const section = sectionViews.get(id)

    if (section == null || page == null) {
      return
    }

    section.view.measureLayout(
      page,
      function rememberPlace(_left, top, _width, height) {
        sectionPlaces.set(id, { id, title: section.title, top, height })
        refresh()
      },
    )
  }

  // Scrolling away from the section of the jump means that someone reads on.
  function forgetChosenWhenLeft() {
    if (chosen == null) {
      return
    }

    const distance = Math.abs(chosen.top - scrolled)

    if (distance > chosen.nearest + 2) {
      chosen = null
      return
    }

    chosen.nearest = Math.min(chosen.nearest, distance)
  }

  // Someone found the way back alone, after the jump had left the place.
  function forgetWayBackWhenThere() {
    if (wayBack == null) {
      return
    }

    const distance = Math.abs(wayBack - scrolled)

    if (distance > windowLength / 2) {
      hasLeftWayBack = true
      return
    }

    if (hasLeftWayBack && distance < windowLength / 4) {
      wayBack = null
    }
  }

  function scrollTo({ top, isAnimated }: Jump) {
    if (isWorthAWayBack({ scrolled, jumpedTo: top, windowLength })) {
      wayBack = scrolled
      hasLeftWayBack = false
    }

    refresh()
    scroller?.scrollTo?.({ y: top, animated: isAnimated })
    scroller?.scrollToOffset?.({ offset: top, animated: isAnimated })
  }

  return {
    share,
    readNow() {
      return now
    },
    subscribe(listener: () => void) {
      listeners.add(listener)

      return function stopListening() {
        listeners.delete(listener)
      }
    },
    keepPage(view: ViewInstance | null) {
      page = view
    },
    keepSection(id: string, title: string, view: ViewInstance | null) {
      if (view == null) {
        sectionViews.delete(id)
        return
      }

      sectionViews.set(id, { title, view })
    },
    forgetSection(id: string) {
      sectionPlaces.delete(id)
      refresh()
    },
    measureSection,
    jumpTo(id: string, isAnimated: boolean) {
      const place = sectionPlaces.get(id)

      if (place == null) {
        return
      }

      const farthest = Math.max(0, contentLength - windowLength)
      const wanted = Math.max(0, place.top - JUMP_GAP)
      const top = Math.min(farthest, wanted)

      chosen = { id, top: wanted, nearest: Infinity }
      scrollTo({ top, isAnimated })
    },
    jumpBack(isAnimated: boolean) {
      if (wayBack == null) {
        return
      }

      const top = wayBack

      chosen = null
      scrollTo({ top, isAnimated })
      wayBack = null
      refresh()
    },
    jumpToTop(isAnimated: boolean) {
      chosen = null
      scrollTo({ top: 0, isAnimated })
    },
    // Spread these on the ScrollView or the list that is read.
    listProps: {
      ref(view: ScrollingView | null) {
        scroller = view
      },
      onScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
        scrolled = nativeEvent.contentOffset.y
        forgetChosenWhenLeft()

        forgetWayBackWhenThere()
        refresh()
      },
      onLayout({ nativeEvent }: LayoutChangeEvent) {
        windowLength = nativeEvent.layout.height
        refresh()
      },
      onContentSizeChange(_width: number, height: number) {
        contentLength = height

        for (const id of sectionViews.keys()) {
          measureSection(id)
        }

        refresh()
      },
      scrollEventThrottle: 16,
    },
  }
}
