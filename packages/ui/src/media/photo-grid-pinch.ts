import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import {
  findNearestPhoto,
  type PhotoGridPhoto,
  placePhotos,
} from './photo-grid-layout'
import {
  type GridZoom,
  pickNextColumns,
  planZoom,
  readZoomShare,
  resistGrowth,
  type ZoomStep,
} from './photo-grid-zoom'

interface WindowPlace {
  x: number
  y: number
}

interface GridPinch<Photo extends PhotoGridPhoto> {
  photos: readonly Photo[]
  columns: number
  columnChoices: readonly number[]
  width: number
  windowHeight: number
  isMotionReduced: boolean
  readScroll: () => number
  scrollTo: (scrolledBy: number) => void
  onColumnsChange: (columns: number, scrolledBy: number) => void
}

interface Pinch {
  focus: WindowPlace
  // The growth at which the shown number of columns began.
  startGrowth: number
  zoom: GridZoom | null
  share: number
}

// Moves the grid between two numbers of columns: held by two fingers, by a
// trackpad, or on its own after a press.
export function useGridPinch<Photo extends PhotoGridPhoto>({
  photos,
  columns,
  columnChoices,
  width,
  windowHeight,
  isMotionReduced,
  readScroll,
  scrollTo,
  onColumnsChange,
}: GridPinch<Photo>) {
  const timeScale = useTimeScale()
  const [zoom, setZoom] = useState<GridZoom | null>(null)
  const [stretchFocus, setStretchFocus] = useState<WindowPlace | null>(null)
  const [share] = useState(function createShare() {
    return new Animated.Value(0)
  })
  const [stretch] = useState(function createStretch() {
    return new Animated.Value(1)
  })

  const pinch = useRef<Pinch | null>(null)
  const shownColumns = useRef(columns)
  const nextScroll = useRef<number | null>(null)
  const settling = useRef<Animated.CompositeAnimation | null>(null)

  // The new grid takes its place and the list jumps to it in one picture.
  useLayoutEffect(
    function takePlace() {
      shownColumns.current = columns

      if (zoom == null && nextScroll.current != null) {
        scrollTo(nextScroll.current)
        nextScroll.current = null
      }
    },
    [columns, zoom, scrollTo],
  )

  useEffect(function stopWhenGone() {
    return function stopSettling() {
      settling.current?.stop()
    }
  }, [])

  function placeColumns(columnCount: number) {
    return placePhotos({ photos, columns: columnCount, width })
  }

  function beginZoom(step: ZoomStep, focus: WindowPlace): GridZoom | null {
    const nextColumns = pickNextColumns(
      shownColumns.current,
      columnChoices,
      step,
    )

    if (nextColumns == null) {
      return null
    }

    const from = placeColumns(shownColumns.current)
    const scrolledBy = nextScroll.current ?? readScroll()
    const anchor = findNearestPhoto(from, {
      x: focus.x,
      y: focus.y + scrolledBy,
    })

    const nextZoom = planZoom({
      from,
      to: placeColumns(nextColumns),
      anchorIndex: anchor?.index ?? 0,
      scrolledBy,
      windowHeight,
    })

    share.setValue(0)
    setZoom(nextZoom)

    return nextZoom
  }

  function arrive(arrivedZoom: GridZoom) {
    nextScroll.current = arrivedZoom.scrolledBy
    shownColumns.current = arrivedZoom.toColumns
    setZoom(null)
    onColumnsChange(arrivedZoom.toColumns, arrivedZoom.scrolledBy)
  }

  function settle(heldZoom: GridZoom, hasArrived: boolean) {
    function finish() {
      settling.current = null

      if (hasArrived) {
        arrive(heldZoom)
        return
      }

      setZoom(null)
    }

    if (isMotionReduced) {
      finish()
      return
    }

    const movement = Animated.timing(share, {
      toValue: Number(hasArrived),
      duration: SETTLE_MILLISECONDS * timeScale,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: canUseNativeDriver(),
    })

    settling.current = movement
    // Also a stopped one ends in its place, so nothing stays halfway.
    movement.start(finish)
  }

  function finishSettling() {
    settling.current?.stop()
  }

  function startPinch(focus: WindowPlace) {
    finishSettling()
    stretch.setValue(1)
    setStretchFocus({ x: focus.x, y: focus.y + readScroll() })
    pinch.current = { focus, startGrowth: 1, zoom: null, share: 0 }
  }

  // Growth counts from the start of the pinch: 2 is twice as far apart.
  function followPinch(growth: number) {
    const held = pinch.current

    if (held == null) {
      return
    }

    const stepGrowth = growth / held.startGrowth
    const step = readStep(stepGrowth)

    if (held.zoom != null && held.zoom.step != step) {
      held.zoom = null
      setZoom(null)
    }

    if (held.zoom == null && Math.abs(stepGrowth - 1) > PINCH_WOBBLE) {
      held.zoom = beginZoom(step, held.focus)
    }

    if (held.zoom == null) {
      held.share = 0
      stretch.setValue(resistGrowth(stepGrowth))
      return
    }

    const { fromSide, toSide } = held.zoom

    held.share = readZoomShare(stepGrowth, fromSide, toSide)
    stretch.setValue(1)
    share.setValue(held.share)

    if (held.share == 1) {
      arrive(held.zoom)
      held.zoom = null
      held.share = 0
      held.startGrowth = growth
    }
  }

  function endPinch() {
    const held = pinch.current

    pinch.current = null

    if (held?.zoom != null) {
      settle(held.zoom, held.share > FAR_ENOUGH)
      return
    }

    if (isMotionReduced) {
      stretch.setValue(1)
      return
    }

    Animated.spring(stretch, {
      toValue: 1,
      bounciness: 0,
      speed: 18,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  function stepColumns(step: ZoomStep) {
    finishSettling()

    const middle = { x: width / 2, y: windowHeight / 2 }
    const nextZoom = beginZoom(step, middle)

    if (nextZoom != null) {
      settle(nextZoom, true)
    }
  }

  return {
    zoom,
    share,
    stretch,
    stretchFocus,
    startPinch,
    followPinch,
    endPinch,
    stepColumns,
  }
}

function readStep(growth: number): ZoomStep {
  if (growth > 1) {
    return 'closer'
  }

  return 'further'
}

const SETTLE_MILLISECONDS = 340
const FAR_ENOUGH = 0.3
const PINCH_WOBBLE = 0.03
