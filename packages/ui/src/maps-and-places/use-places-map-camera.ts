import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import {
  dragCamera,
  findNearestCopy,
  isSameView,
  limitCamera,
  type MapCamera,
  type MapSize,
  type MapSpot,
  measureWorld,
  mixCameras,
  zoomCamera,
} from './places-map/camera'

interface CameraSettings {
  // Shown until somebody moves the map.
  home: MapCamera
  size: MapSize
  largestZoom: number
  onSettle: (camera: MapCamera) => void
}

// Drawn beyond every edge, so a drag shows more map without drawing it again.
export const DRAWN_MARGIN = 120

// Closer or further than this, the pins are grouped again on the way.
const LARGEST_STRETCH = 1.5

const ZOOM_MILLISECONDS = 320
const WHEEL_REST_MILLISECONDS = 140
const MIDDLE: MapSpot = { right: 0, down: 0 }

// Moves the whole map as one picture under the finger. React draws the map again
// only when the finger lets go, or gets near the edge of what is drawn.
export function usePlacesMapCamera({
  home,
  size,
  largestZoom,
  onSettle,
}: CameraSettings) {
  const timeScale = useTimeScale()
  const [movedCamera, setMovedCamera] = useState<MapCamera | null>(null)
  const [layer] = useState(function createLayer() {
    return {
      right: new Animated.Value(0),
      down: new Animated.Value(0),
      stretch: new Animated.Value(1),
      // Pins keep their size while the map under them grows.
      pinStretch: new Animated.Value(1),
    }
  })
  const progress = useAnimatedValue(0)

  const limits = { size, largestZoom }
  const drawnCamera = limitCamera(movedCamera ?? home, limits)

  // A glide goes on while React draws, so it reads the newest of these.
  const drawing = useRef({ camera: drawnCamera, limits })
  const liveCamera = useRef(drawnCamera)
  const settledCamera = useRef(drawnCamera)
  const wheelRest = useRef<ReturnType<typeof setTimeout>>(undefined)

  // The new drawing and its place change in the same picture.
  useLayoutEffect(function placeNewDrawing() {
    const wasDrawn = drawing.current
    const isSameSize =
      wasDrawn.limits.size.width == size.width &&
      wasDrawn.limits.size.height == size.height

    if (isSameSize && isSameView(wasDrawn.camera, drawnCamera)) {
      return
    }

    drawing.current = { camera: drawnCamera, limits }

    if (movedCamera == null) {
      liveCamera.current = drawnCamera
      settledCamera.current = drawnCamera
    }

    liveCamera.current = limitCamera(liveCamera.current, limits)
    showLive()
  })

  useEffect(
    function stopWhenGone() {
      return function stop() {
        progress.stopAnimation()
        clearTimeout(wheelRest.current)
      }
    },
    [progress],
  )

  function showLive() {
    const { camera } = drawing.current
    const live = liveCamera.current
    const world = measureWorld(live.zoom)
    const stretch = 2 ** (live.zoom - camera.zoom)

    layer.right.setValue((camera.x - live.x) * world)
    layer.down.setValue((camera.y - live.y) * world)
    layer.stretch.setValue(stretch)
    layer.pinStretch.setValue(1 / stretch)
  }

  function isBeyondDrawing() {
    const { camera } = drawing.current
    const live = liveCamera.current
    const world = measureWorld(live.zoom)
    const right = Math.abs(camera.x - live.x) * world
    const down = Math.abs(camera.y - live.y) * world
    const stretch = 2 ** Math.abs(live.zoom - camera.zoom)

    return Math.max(right, down) > DRAWN_MARGIN || stretch > LARGEST_STRETCH
  }

  function moveTo(camera: MapCamera) {
    const { camera: shownCamera, limits: latestLimits } = drawing.current

    liveCamera.current = limitCamera(camera, latestLimits)

    if (isBeyondDrawing()) {
      setMovedCamera(liveCamera.current)
      return
    }

    // From the first move on, new places no longer change what the map shows.
    setMovedCamera(function keepWhatIsShown(latestMovedCamera) {
      return latestMovedCamera ?? shownCamera
    })
    showLive()
  }

  function settle() {
    if (isSameView(settledCamera.current, liveCamera.current)) {
      return
    }

    settledCamera.current = liveCamera.current
    setMovedCamera(liveCamera.current)
    onSettle(liveCamera.current)
  }

  // Stops a glide where it is.
  function hold() {
    progress.stopAnimation()

    return liveCamera.current
  }

  function glideTo(target: MapCamera, milliseconds = ZOOM_MILLISECONDS) {
    const from = hold()
    const to = limitCamera(
      { ...target, x: findNearestCopy(target.x, from.x) },
      drawing.current.limits,
    )

    if (timeScale == 0) {
      moveTo(to)
      settle()
      return
    }

    progress.setValue(0)

    const listener = progress.addListener(function showProgress({ value }) {
      moveTo(mixCameras(from, to, value))
    })

    Animated.timing(progress, {
      toValue: 1,
      duration: milliseconds * timeScale,
      easing: Easing.out(Easing.cubic),
      // The map has to know where it is on every frame.
      useNativeDriver: false,
    }).start(function finish({ finished }) {
      progress.removeListener(listener)

      if (finished) {
        settle()
      }
    })
  }

  function glideBy(way: MapSpot, milliseconds?: number) {
    glideTo(dragCamera(liveCamera.current, way), milliseconds)
  }

  // Around this spot, and no closer than the map goes.
  function readZoomed(from: MapCamera, steps: number, spot: MapSpot) {
    const wantedCamera = { ...from, zoom: from.zoom + steps }
    const { zoom } = limitCamera(wantedCamera, drawing.current.limits)

    return zoomCamera(from, spot, zoom)
  }

  function zoomBy(steps: number, spot: MapSpot = MIDDLE) {
    glideTo(readZoomed(hold(), steps, spot))
  }

  // A wheel never says when it is done, so the map waits for a short rest.
  function followWheel(steps: number, spot: MapSpot) {
    moveTo(readZoomed(hold(), steps, spot))
    clearTimeout(wheelRest.current)
    wheelRest.current = setTimeout(settle, WHEEL_REST_MILLISECONDS)
  }

  return {
    camera: drawnCamera,
    layer,
    hold,
    moveTo,
    settle,
    glideTo,
    glideBy,
    zoomBy,
    readZoomed,
    followWheel,
  }
}
