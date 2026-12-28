import { rowPlaces } from '@/pricing/booking-app/screens'

// The row moves as one animation of the browser, so it stays smooth while a new
// screen is being made. Everything else only changes its speed or its place.
// A place is counted in phones: 2.5 means that half of the third one has left.
const MILLISECONDS_PER_PLACE = 8500
const LAPS_EACH_WAY = 4
const FARTHEST_PLACE = rowPlaces.length * LAPS_EACH_WAY
const EASING_MILLISECONDS = 260
const GLIDE_MILLISECONDS = 620
const CALM_DIFFERENCE = 0.005

export interface RowMotion {
  readPlace: () => number
  putAt: (place: number) => void
  // 1 is the normal speed, 0 stands still.
  easeToSpeed: (speed: number) => void
  throwWithSpeed: (placesPerMillisecond: number, restingSpeed: number) => void
  glideTo: (place: number, isInstant: boolean) => void
  end: () => void
}

interface RowMotionOptions {
  track: HTMLElement
  startPlace: number
  // -1 on a page that reads from right to left.
  direction: 1 | -1
  onMove: () => void
}

export function startRowMotion({
  track,
  startPlace,
  direction,
  onMove,
}: RowMotionOptions): RowMotion {
  const farRight = FARTHEST_PLACE * direction

  const animation = track.animate(
    [
      { transform: `translateX(calc(var(--step) * ${farRight}))` },
      { transform: `translateX(calc(var(--step) * ${-farRight}))` },
    ],
    { duration: FARTHEST_PLACE * 2 * MILLISECONDS_PER_PLACE, fill: 'both' },
  )

  let speed = 0
  let nextFrame = 0

  setSpeed(0)
  putAt(startPlace)

  function readPlace() {
    const shownTime = Number(animation.currentTime)

    return shownTime / MILLISECONDS_PER_PLACE - FARTHEST_PLACE
  }

  function putAt(place: number) {
    animation.currentTime = (place + FARTHEST_PLACE) * MILLISECONDS_PER_PLACE
  }

  function setSpeed(newSpeed: number) {
    speed = newSpeed
    animation.playbackRate = newSpeed
  }

  function easeToSpeed(wantedSpeed: number) {
    cancelAnimationFrame(nextFrame)

    let lastTime = performance.now()

    function easeOneFrame(time: number) {
      const elapsed = Math.max(0, time - lastTime)
      const share = 1 - Math.exp(-elapsed / EASING_MILLISECONDS)

      lastTime = time
      setSpeed(speed + (wantedSpeed - speed) * share)
      onMove()

      if (Math.abs(wantedSpeed - speed) < CALM_DIFFERENCE) {
        setSpeed(wantedSpeed)

        return
      }

      nextFrame = requestAnimationFrame(easeOneFrame)
    }

    nextFrame = requestAnimationFrame(easeOneFrame)
  }

  function throwWithSpeed(placesPerMillisecond: number, restingSpeed: number) {
    setSpeed(placesPerMillisecond * MILLISECONDS_PER_PLACE)
    easeToSpeed(restingSpeed)
  }

  function glideTo(place: number, isInstant: boolean) {
    cancelAnimationFrame(nextFrame)
    setSpeed(0)

    if (isInstant) {
      putAt(place)
      onMove()

      return
    }

    const firstPlace = readPlace()
    const startTime = performance.now()

    function glideOneFrame(time: number) {
      const elapsed = Math.max(0, time - startTime)
      const progress = Math.min(1, elapsed / GLIDE_MILLISECONDS)
      const easedProgress = 1 - (1 - progress) ** 4

      putAt(firstPlace + (place - firstPlace) * easedProgress)
      onMove()

      if (progress < 1) {
        nextFrame = requestAnimationFrame(glideOneFrame)
      }
    }

    nextFrame = requestAnimationFrame(glideOneFrame)
  }

  function end() {
    cancelAnimationFrame(nextFrame)
    animation.cancel()
  }

  return { readPlace, putAt, easeToSpeed, throwWithSpeed, glideTo, end }
}
