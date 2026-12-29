import { type ComponentRef, type RefObject, useRef } from 'react'
import type {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
} from 'react-native'
import { keepBetween } from '../device/keep-between'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import {
  readPageElement,
  readPageWindow,
  readTopOnScreen,
  scrollPageBy,
} from './reorder-list-page'
import { pickScrollStep, pickScrollToShow } from './reorder-list-rules'

interface ListScrollOptions {
  frameRef: RefObject<unknown>
  scrollsInside: boolean
  totalHeight: number
}

interface RowPlace {
  top: number
  height: number
}

interface CarriedRow extends RowPlace {
  movedDown: number
}

const CALM_SCROLL = 2

// A list with a highest height scrolls inside itself. Any other one lets the
// page around it scroll, which works in a browser only.
export function useListScroll({
  frameRef,
  scrollsInside,
  totalHeight,
}: ListScrollOptions) {
  const isMotionReduced = useReducedMotion()
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const scrolledBy = useRef(0)
  const windowHeight = useRef(0)

  function readScroll() {
    return scrolledBy.current
  }

  function scrollTo(nextScroll: number) {
    scrolledBy.current = nextScroll
    scrollRef.current?.scrollTo({ y: nextScroll, animated: false })
  }

  // A carried row never leaves the part of the list that can be seen.
  function keepInSight({ top, height }: RowPlace): number {
    let highestTop = 0
    let lowestTop = totalHeight - height

    if (scrollsInside) {
      const windowBottom = scrolledBy.current + windowHeight.current

      highestTop = scrolledBy.current
      lowestTop = Math.min(lowestTop, windowBottom - height)
    }

    return keepBetween(top, highestTop, Math.max(lowestTop, highestTop))
  }

  function showRow({ top, height }: RowPlace) {
    if (scrollsInside) {
      const nextScroll = pickScrollToShow({
        top,
        height,
        scrolledBy: scrolledBy.current,
        windowHeight: windowHeight.current,
      })

      scrollTo(nextScroll)
      return
    }

    const frame = readPageElement(frameRef.current)

    if (frame == null) {
      return
    }

    const pageWindow = readPageWindow(frame)

    const nextWindowTop = pickScrollToShow({
      top: readTopOnScreen(frame) + top,
      height,
      scrolledBy: pageWindow.top,
      windowHeight: pageWindow.bottom - pageWindow.top,
    })

    scrollPageBy(frame, nextWindowTop - pageWindow.top)
  }

  function scrollNearEdge(row: CarriedRow) {
    if (scrollsInside) {
      scrollListNearEdge(row)
      return
    }

    scrollPageNearEdge(row)
  }

  function scrollListNearEdge({ top, height, movedDown }: CarriedRow) {
    const windowBottom = scrolledBy.current + windowHeight.current

    const step = pickStep({
      spaceAbove: top - scrolledBy.current,
      spaceBelow: windowBottom - top - height,
      movedDown,
    })

    const furthestScroll = Math.max(totalHeight - windowHeight.current, 0)
    const wantedScroll = Math.max(scrolledBy.current + step, 0)

    scrollTo(Math.min(wantedScroll, furthestScroll))
  }

  function scrollPageNearEdge({ top, height, movedDown }: CarriedRow) {
    const frame = readPageElement(frameRef.current)

    if (frame == null) {
      return
    }

    const pageWindow = readPageWindow(frame)
    const rowTop = readTopOnScreen(frame) + top

    const step = pickStep({
      spaceAbove: rowTop - pageWindow.top,
      spaceBelow: pageWindow.bottom - rowTop - height,
      movedDown,
    })

    scrollPageBy(frame, step)
  }

  // Without this scrolling the other places are out of reach, so for somebody
  // who asked for less movement it only slows down.
  function pickStep(edges: Parameters<typeof pickScrollStep>[0]) {
    const step = pickScrollStep(edges)

    if (isMotionReduced) {
      return Math.sign(step) * CALM_SCROLL
    }

    return step
  }

  function rememberScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrolledBy.current = event.nativeEvent.contentOffset.y
  }

  function rememberWindowHeight(event: LayoutChangeEvent) {
    windowHeight.current = event.nativeEvent.layout.height
  }

  return {
    scrollRef,
    readScroll,
    keepInSight,
    showRow,
    scrollNearEdge,
    rememberScroll,
    rememberWindowHeight,
  }
}
