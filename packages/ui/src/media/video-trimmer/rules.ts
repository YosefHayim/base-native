import { keepBetween } from '../../device/keep-between'

// In seconds of the whole video.
export interface TrimRange {
  start: number
  end: number
}

export type TrimHandle = 'start' | 'end'
export type GrabbedPart = TrimHandle | 'playhead'

// Why a handle went no further.
export type TrimStop = 'shortest' | 'longest'

export interface TrimLimits {
  duration: number
  frameRate: number
  minLength: number
  maxLength: number
}

interface HandleMove {
  range: TrimRange
  handle: TrimHandle
  // Where the finger wants the handle.
  seconds: number
}

interface MovedHandle {
  range: TrimRange
  stop: TrimStop | null
}

interface FrameLimits {
  last: number
  shortest: number
  longest: number
}

interface GrabPlaces {
  finger: number
  start: number
  end: number
}

// Fractions of a second don't add up exactly, so 2 seconds may be 59.9999 frames.
const ROUNDING_ROOM = 0.001

const HANDLE_REACH = 30

// How far the finger is from the film, and how much of its way still counts.
const FINENESS_STEPS = [
  { distance: 160, share: 0.1 },
  { distance: 100, share: 0.25 },
  { distance: 48, share: 0.5 },
]

export function snapToFrame(seconds: number, frameRate: number): number {
  return Math.round(seconds * frameRate) / frameRate
}

// A range that the app gives may be too long, too short or outside of the video.
export function fitRange(range: TrimRange, limits: TrimLimits): TrimRange {
  if (limits.duration <= 0) {
    return { start: 0, end: 0 }
  }

  const { last, shortest, longest } = countFrames(limits)
  const wantedStart = Math.round(range.start * limits.frameRate)
  const wantedEnd = Math.round(range.end * limits.frameRate)
  const start = keepBetween(wantedStart, 0, last - shortest)
  const furthestEnd = Math.min(start + longest, last)
  const end = keepBetween(wantedEnd, start + shortest, furthestEnd)

  return writeSeconds(start, end, limits.frameRate)
}

// Less than a frame is only rounding, and not worth telling the app.
export function isCutToFit(
  given: TrimRange,
  fitted: TrimRange,
  frameRate: number,
): boolean {
  const oneFrame = 1 / frameRate
  const movedStart = Math.abs(given.start - fitted.start)
  const movedEnd = Math.abs(given.end - fitted.end)

  return movedStart >= oneFrame || movedEnd >= oneFrame
}

// At the shortest length the handle stops. At the longest one it takes the
// other handle along, so the chosen part slides over the video.
export function moveHandle(move: HandleMove, limits: TrimLimits): MovedHandle {
  const { frameRate } = limits
  const { last, shortest, longest } = countFrames(limits)
  const wantedFrame = Math.round(move.seconds * frameRate)
  let start = Math.round(move.range.start * frameRate)
  let end = Math.round(move.range.end * frameRate)
  let stop: TrimStop | null = null

  if (move.handle == 'start') {
    start = keepBetween(wantedFrame, 0, end - shortest)

    if (wantedFrame > end - shortest) {
      stop = 'shortest'
    }

    if (end - start > longest) {
      end = start + longest
      stop = 'longest'
    }
  }

  if (move.handle == 'end') {
    end = keepBetween(wantedFrame, start + shortest, last)

    if (wantedFrame < start + shortest) {
      stop = 'shortest'
    }

    if (end - start > longest) {
      start = end - longest
      stop = 'longest'
    }
  }

  return { range: writeSeconds(start, end, frameRate), stop }
}

export function isSameRange(first: TrimRange, second: TrimRange): boolean {
  return first.start == second.start && first.end == second.end
}

// Play always shows the chosen part: from the playhead, or from the start when
// the playhead waits at the end or outside.
export function pickPlayStart(
  position: number,
  range: TrimRange,
  frameRate: number,
): number {
  const lastFrameStart = range.end - 1 / frameRate

  if (position < range.start || position >= lastFrameStart) {
    return range.start
  }

  return position
}

export function keepInRange(position: number, range: TrimRange): number {
  // A video that has not loaded yet has no frame before its end.
  const latest = Math.max(range.start, range.end)

  return keepBetween(position, range.start, latest)
}

// A finger beside the film moves in small steps, for a frame that is hard to hit.
export function readFineness(distanceFromFilm: number): number {
  const reachedStep = FINENESS_STEPS.find(function isReached({ distance }) {
    return distanceFromFilm >= distance
  })

  return reachedStep?.share ?? 1
}

// Two handles that stand close share the finger's reach: the nearer one takes it.
export function pickGrabbedPart({
  finger,
  start,
  end,
}: GrabPlaces): GrabbedPart {
  const startDistance = Math.abs(finger - start)
  const endDistance = Math.abs(finger - end)
  const isAtHandle = Math.min(startDistance, endDistance) <= HANDLE_REACH

  if (isAtHandle == false) {
    return 'playhead'
  }

  if (startDistance < endDistance) {
    return 'start'
  }

  return 'end'
}

// Each picture of the film stands for the middle of its own stretch of time.
export function listFrameTimes(duration: number, count: number): number[] {
  const places = Array.from({ length: count }).keys()

  return Array.from(places, function pickMiddle(place) {
    return (duration * (place + 0.5)) / count
  })
}

export function pickNearestPicture<Picture>(
  pictures: readonly Picture[],
  share: number,
): Picture | undefined {
  const place = Math.floor(share * pictures.length)

  return pictures[Math.min(place, pictures.length - 1)]
}

// Hundredths, because a frame is about three of them.
export function writeTime(seconds: number): string {
  const hundredths = Math.round(seconds * 100)
  const minutes = Math.floor(hundredths / 6000)
  const rest = hundredths - minutes * 6000
  const wholeSeconds = String(Math.floor(rest / 100)).padStart(2, '0')
  const fraction = String(rest % 100).padStart(2, '0')

  return `${minutes}:${wholeSeconds}.${fraction}`
}

// How far along the video a moment is, from 0 to 1.
export function readShare(seconds: number, duration: number): number {
  if (duration <= 0) {
    return 0
  }

  return keepBetween(seconds / duration, 0, 1)
}

function countFrames(limits: TrimLimits): FrameLimits {
  const { duration, frameRate, minLength, maxLength } = limits
  const last = Math.max(Math.floor(duration * frameRate + ROUNDING_ROOM), 1)
  const wantedShortest = Math.ceil(minLength * frameRate - ROUNDING_ROOM)
  const shortest = keepBetween(wantedShortest, 1, last)
  const wantedLongest = Math.min(maxLength * frameRate + ROUNDING_ROOM, last)
  const longest = Math.max(Math.floor(wantedLongest), shortest)

  return { last, shortest, longest }
}

function writeSeconds(
  startFrame: number,
  endFrame: number,
  frameRate: number,
): TrimRange {
  return { start: startFrame / frameRate, end: endFrame / frameRate }
}
