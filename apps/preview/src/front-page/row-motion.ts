import {
  countLaps,
  countRounds,
  FIRST_SHIFT,
  findMiddleShift,
  listNearColumns,
  type PartPlace,
} from './row-places'

// Each reason to stand still ends by itself, and the row flows again when none
// is left.
export type HoldReason = 'pointed' | 'keyboard' | 'forward' | 'dragged'

export interface RowMotion {
  hold: (reason: HoldReason) => void
  release: (reason: HoldReason) => void
  // Stands still in this very moment, for a picture of the page.
  freeze: () => void
  push: (pixels: number) => void
  throwAt: (pixelsPerSecond: number) => void
  glideTo: (slot: Element) => void
  // At once, and only when it isn't seen as a whole.
  show: (slot: Element) => void
  // A part outside its row stays alive wherever the row goes, until it is back.
  keepAwake: (slot: Element) => void
  letRest: (slot: Element) => void
  stop: () => void
}

interface RowSettings {
  // The window that the row passes through.
  room: HTMLElement
  // All parts once, and then again as often as the window needs it.
  track: HTMLElement
  columnsPerRound: number
  // Below zero it flows to the left.
  pixelsPerSecond: number
  // The columns whose parts have to be alive now.
  onAwakeChange: (awakeColumns: readonly number[]) => void
  onRoundsChange: (rounds: number) => void
}

// Larger numbers arrive sooner. The stop takes about half a second.
const SPEED_CHANGE = 5
const GLIDE_CHANGE = 8
const LONGEST_FRAME = 0.05
const SLOWEST_SPEED = 0.4
const CLOSE_ENOUGH = 0.3

export function startRowMotion(settings: RowSettings): RowMotion {
  const { room, track, pixelsPerSecond } = settings
  const holdReasons = new Set<HoldReason>()
  const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const slotsWithPartAway = new Set<Element>()

  let columns: HTMLElement[] = []
  let places: PartPlace[] = []
  let shownLaps: number[] = []
  let awakeColumns: readonly number[] = []
  let rowLength = 1
  let roomWidth = 0
  let shift = FIRST_SHIFT
  let speed = 0
  let glideTarget: number | null = null
  let isInWindow = false
  let frame: number | null = null
  let frameTime = 0

  function measure() {
    columns = [...track.querySelectorAll<HTMLElement>(':scope > [data-column]')]
    places = columns.map(function measureColumn(column) {
      return { start: column.offsetLeft, width: column.offsetWidth }
    })
    rowLength = track.offsetWidth
    roomWidth = room.offsetWidth
    shownLaps = []

    // A page that isn't shown has no sizes.
    if (rowLength == 0) {
      return
    }

    // The new round changes the size of the track, and that measures it again.
    const shownRounds = columns.length / settings.columnsPerRound
    const rounds = countRounds(rowLength / shownRounds, roomWidth)

    if (rounds != shownRounds) {
      settings.onRoundsChange(rounds)
    }

    draw()
  }

  function wakeNearColumns() {
    const nearColumns = listNearColumns(places, { shift, rowLength }, roomWidth)
    const columnsWithPartAway = [...slotsWithPartAway].map(findColumn)
    const nextColumns = new Set([...nearColumns, ...columnsWithPartAway])
    const isUnchanged =
      nextColumns.size == awakeColumns.length &&
      awakeColumns.every(function staysAwake(position) {
        return nextColumns.has(position)
      })

    if (isUnchanged) {
      return
    }

    awakeColumns = [...nextColumns]
    settings.onAwakeChange(awakeColumns)
  }

  function draw() {
    track.style.transform = `translate3d(${shift}px,0,0)`

    for (const [position, column] of columns.entries()) {
      const place = places[position]

      if (place == null) {
        continue
      }

      const laps = countLaps(place, { shift, rowLength })

      if (laps != shownLaps[position]) {
        shownLaps[position] = laps
        column.style.transform = `translateX(${-laps * rowLength}px)`
      }
    }

    wakeNearColumns()
  }

  function findColumn(slot: Element): number {
    return columns.findIndex(function holdsSlot(column) {
      return column.contains(slot)
    })
  }

  function findShiftFor(slot: Element): number {
    const place = places[findColumn(slot)]

    if (place == null) {
      return shift
    }

    return findMiddleShift(place, { shift, rowLength }, roomWidth)
  }

  function pickWantedSpeed(): number {
    if (holdReasons.size > 0 || calmQuery.matches) {
      return 0
    }

    return pixelsPerSecond
  }

  function flow(seconds: number) {
    const change = 1 - Math.exp(-SPEED_CHANGE * seconds)

    speed += (pickWantedSpeed() - speed) * change
    shift += speed * seconds
  }

  function glide(target: number, seconds: number) {
    const change = 1 - Math.exp(-GLIDE_CHANGE * seconds)

    speed = 0
    shift += (target - shift) * change

    if (Math.abs(target - shift) < CLOSE_ENOUGH) {
      shift = target
      glideTarget = null
    }
  }

  function move(time: number) {
    const seconds = Math.min((time - frameTime) / 1000, LONGEST_FRAME)

    frameTime = time

    if (glideTarget == null) {
      flow(seconds)
    } else {
      glide(glideTarget, seconds)
    }

    draw()

    const isResting =
      glideTarget == null &&
      pickWantedSpeed() == 0 &&
      Math.abs(speed) < SLOWEST_SPEED

    if (isResting) {
      speed = 0
      frame = null
      return
    }

    frame = requestAnimationFrame(move)
  }

  function wake() {
    if (frame != null || isInWindow == false) {
      return
    }

    frameTime = performance.now()
    frame = requestAnimationFrame(move)
  }

  function sleep() {
    if (frame != null) {
      cancelAnimationFrame(frame)
      frame = null
    }
  }

  // Out of the window nothing is moved.
  const windowWatcher = new IntersectionObserver(function followWindow(sights) {
    isInWindow = sights.at(-1)?.isIntersecting == true

    if (isInWindow) {
      wake()
      return
    }

    sleep()
  })

  const sizeWatcher = new ResizeObserver(measure)

  windowWatcher.observe(room)
  sizeWatcher.observe(room)
  sizeWatcher.observe(track)
  calmQuery.addEventListener('change', wake)
  measure()

  return {
    hold(reason) {
      holdReasons.add(reason)
    },

    release(reason) {
      holdReasons.delete(reason)
      wake()
    },

    freeze() {
      speed = 0
    },

    push(pixels) {
      glideTarget = null
      speed = 0
      shift += pixels
      draw()
      wake()
    },

    throwAt(pixelsThrown) {
      speed = pixelsThrown
      wake()
    },

    glideTo(slot) {
      const target = findShiftFor(slot)

      if (calmQuery.matches) {
        shift = target
        draw()
        return
      }

      glideTarget = target
      wake()
    },

    show(slot) {
      if (isWholeInWindow(slot)) {
        return
      }

      glideTarget = null
      shift = findShiftFor(slot)
      draw()
    },

    keepAwake(slot) {
      slotsWithPartAway.add(slot)
      wakeNearColumns()
    },

    letRest(slot) {
      slotsWithPartAway.delete(slot)
      wakeNearColumns()
    },

    stop() {
      sleep()
      windowWatcher.disconnect()
      sizeWatcher.disconnect()
      calmQuery.removeEventListener('change', wake)
    },
  }
}

// Whether a part can be seen from one side to the other.
export function isWholeInWindow(slot: Element): boolean {
  const { left, right } = slot.getBoundingClientRect()

  return left >= 0 && right <= window.innerWidth
}
