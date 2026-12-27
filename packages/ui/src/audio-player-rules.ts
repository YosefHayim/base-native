export interface AudioChapter {
  id: string
  title: string
  start: number
}

export interface WaveView {
  // The first second in sight, and how many seconds are in sight.
  start: number
  span: number
}

interface ZoomPull {
  // How far the finger is from the wave, up or down.
  distance: number
  mostZoom: number
}

interface TrackSize {
  seconds: number
  width: number
}

interface ScrubMove extends TrackSize {
  position: number
  moved: number
  zoom: number
}

interface WaveViewOptions extends TrackSize {
  position: number
  headPlace: number
  zoom: number
}

interface WaveBars {
  levels: readonly number[]
  seconds: number
  view: WaveView
  barCount: number
}

interface TimeLeft {
  seconds: number
  position: number
  speed: number
}

export function keepBetween(amount: number, least: number, most: number) {
  return Math.min(Math.max(amount, least), most)
}

// Close to the wave nothing changes. Further away the wave opens up, twice as
// wide for every step the finger moves away.
export function pickZoom({ distance, mostZoom }: ZoomPull): number {
  const pulled = Math.max(distance - STEADY_DISTANCE, 0)
  const zoom = 2 ** (pulled / DOUBLING_DISTANCE)

  return Math.min(zoom, mostZoom)
}

// A long recording can open up further than a short song.
export function pickMostZoom({ seconds, width }: TrackSize): number {
  if (width <= 0) {
    return LEAST_MOST_ZOOM
  }

  const secondsPerPixel = seconds / width
  const wantedZoom = secondsPerPixel / FINEST_SECONDS_PER_PIXEL

  return keepBetween(wantedZoom, LEAST_MOST_ZOOM, MOST_ZOOM)
}

export function moveByFinger({
  position,
  moved,
  zoom,
  seconds,
  width,
}: ScrubMove): number {
  const secondsPerPixel = seconds / width / zoom

  return keepBetween(position + moved * secondsPerPixel, 0, seconds)
}

// The place being looked for stays under the finger while the wave opens up
// around it, but nothing before the start or after the end is ever shown.
export function pickWaveView({
  position,
  headPlace,
  zoom,
  seconds,
  width,
}: WaveViewOptions): WaveView {
  const span = seconds / zoom

  if (width <= 0) {
    return { start: 0, span }
  }

  const secondsBeforeHead = (headPlace / width) * span
  const start = keepBetween(position - secondsBeforeHead, 0, seconds - span)

  return { start, span }
}

// Each bar shows the loudest moment of its part, so a short sound is never
// lost. Bars closer together than the levels grow smoothly from one to the next.
export function readWaveBars({
  levels,
  seconds,
  view,
  barCount,
}: WaveBars): number[] {
  const bars: number[] = []

  if (levels.length == 0 || seconds <= 0) {
    return Array<number>(barCount).fill(0)
  }

  const levelsPerSecond = levels.length / seconds
  const levelsPerBar = (view.span / barCount) * levelsPerSecond

  for (const barNumber of Array(barCount).keys()) {
    const first = view.start * levelsPerSecond + barNumber * levelsPerBar

    if (levelsPerBar >= 1) {
      const part = levels.slice(
        Math.floor(first),
        Math.ceil(first + levelsPerBar),
      )

      bars.push(keepBetween(Math.max(0, ...part), 0, 1))
      continue
    }

    bars.push(readLevelBetween(levels, first))
  }

  return bars
}

function readLevelBetween(levels: readonly number[], place: number): number {
  const before = Math.floor(place)
  const last = levels.length - 1
  const levelBefore = levels[Math.min(before, last)] ?? 0
  const levelAfter = levels[Math.min(before + 1, last)] ?? 0
  const share = place - before

  return keepBetween(levelBefore + (levelAfter - levelBefore) * share, 0, 1)
}

// Before the first chapter begins, the first one is still the one to show.
export function findChapter(
  chapters: readonly AudioChapter[],
  position: number,
): AudioChapter | undefined {
  const begunChapters = chapters.filter(function hasBegun(chapter) {
    return chapter.start <= position
  })

  return begunChapters.at(-1) ?? chapters[0]
}

export function pickNextSpeed(
  speeds: readonly number[],
  speed: number,
): number {
  const faster = speeds.find(function isFaster(choice) {
    return choice > speed
  })

  return faster ?? speeds[0] ?? 1
}

// The time a person really waits: at double speed an hour takes half an hour.
export function readTimeLeft({ seconds, position, speed }: TimeLeft): number {
  return Math.max(seconds - position, 0) / speed
}

export function formatPlayTime(seconds: number): string {
  const wholeSeconds = Math.floor(Math.max(seconds, 0))
  const hours = Math.floor(wholeSeconds / 3600)
  const minutes = Math.floor(wholeSeconds / 60) % 60
  const restSeconds = String(wholeSeconds % 60).padStart(2, '0')

  if (hours == 0) {
    return `${minutes}:${restSeconds}`
  }

  return `${hours}:${String(minutes).padStart(2, '0')}:${restSeconds}`
}

interface ButtonRoom {
  // 0 while nothing is measured.
  width: number
  moveButtonCount: number
  sideWidth: number
}

// Every button stays large enough for a finger, so without room for all of
// them the ones at the sides move to a row of their own.
export function needsLowerRow({
  width,
  moveButtonCount,
  sideWidth,
}: ButtonRoom): boolean {
  const middleWidth = PLAY_SIDE + moveButtonCount * (BUTTON_SIDE + BUTTON_GAP)
  const sidesWidth = (sideWidth + BUTTON_GAP - SIDE_REACH) * 2

  return width > 0 && width < middleWidth + sidesWidth
}

export const PLAY_SIDE = 60
export const BUTTON_SIDE = 44
export const BUTTON_GAP = 8
// How far a side button reaches past the edge.
export const SIDE_REACH = 6

const STEADY_DISTANCE = 40
const DOUBLING_DISTANCE = 44
const FINEST_SECONDS_PER_PIXEL = 0.1
const LEAST_MOST_ZOOM = 4
const MOST_ZOOM = 32
