import type { Wall } from './wall-words'

// The wall is one canvas. Each switch is stamped from a picture of the track and
// one of the ball, so a frame costs two copies for each switch.
const TRAVEL_SECONDS = 0.22
const WAVE_PIXELS_PER_SECOND = 900
const HAND_MILLISECONDS = 650
const PRESS_MILLISECONDS = 1600
const RING_MILLISECONDS = 70

interface Toggle {
  // 0 off, 1 on.
  at: number
  // What the canvas shows, so a resting switch is not drawn again.
  drawnAt: number
  // What the words ask for, and from when.
  wordsOn: boolean
  nextWordsOn: boolean
  changesAt: number
  flipFrom: number
  flipUntil: number
}

interface Stamps {
  off: HTMLCanvasElement
  on: HTMLCanvasElement
  ball: HTMLCanvasElement
}

interface StampSize {
  width: number
  height: number
}

function paintStamp({ width, height }: StampSize) {
  const canvas = document.createElement('canvas')

  canvas.width = Math.ceil(width)
  canvas.height = Math.ceil(height)

  return canvas
}

function paintTrack(size: StampSize, colors: [string, string]) {
  const canvas = paintStamp(size)
  const pen = canvas.getContext('2d')

  if (pen == null) {
    return canvas
  }

  const gap = size.width * 0.07
  const trackWidth = size.width - gap * 2
  const trackHeight = Math.min(size.height - gap * 2, trackWidth * 0.62)
  const top = (size.height - trackHeight) / 2
  const shade = pen.createLinearGradient(0, top, 0, top + trackHeight)

  shade.addColorStop(0, colors[0])
  shade.addColorStop(1, colors[1])
  pen.fillStyle = shade
  pen.beginPath()
  pen.roundRect(gap, top, trackWidth, trackHeight, trackHeight / 2)
  pen.fill()
  // The lamp from above catches the lower lip of each slot.
  pen.strokeStyle = 'rgba(255, 255, 255, 0.09)'
  pen.lineWidth = Math.max(1, size.width / 30)
  pen.stroke()

  return canvas
}

function readBallRadius({ width, height }: StampSize) {
  return Math.min(height * 0.36, width * 0.25)
}

function paintBall(size: StampSize) {
  const radius = readBallRadius(size)
  const side = radius * 3
  const canvas = paintStamp({ width: side, height: side })
  const pen = canvas.getContext('2d')

  if (pen == null) {
    return canvas
  }

  const middle = side / 2
  const gloss = pen.createRadialGradient(
    middle - radius * 0.3,
    middle - radius * 0.45,
    radius * 0.1,
    middle,
    middle,
    radius,
  )

  gloss.addColorStop(0, '#ffffff')
  gloss.addColorStop(0.55, '#e3e7f6')
  gloss.addColorStop(1, '#8b93b5')
  pen.shadowColor = 'rgba(0, 0, 0, 0.6)'
  pen.shadowBlur = radius * 0.5
  pen.shadowOffsetY = radius * 0.3
  pen.fillStyle = gloss
  pen.beginPath()
  pen.arc(middle, middle, radius, 0, Math.PI * 2)
  pen.fill()

  return canvas
}

function paintStamps(size: StampSize): Stamps {
  return {
    off: paintTrack(size, ['#05060a', '#181b27']),
    on: paintTrack(size, ['#1b37ae', '#3f66f5']),
    ball: paintBall(size),
  }
}

interface SwitchDrawing {
  pen: CanvasRenderingContext2D
  stamps: Stamps
  size: StampSize
  left: number
  top: number
  at: number
}

function drawSwitch({ pen, stamps, size, left, top, at }: SwitchDrawing) {
  pen.globalAlpha = 1
  pen.drawImage(stamps.off, left, top)

  if (at > 0) {
    pen.globalAlpha = at
    pen.drawImage(stamps.on, left, top)
    pen.globalAlpha = 1
  }

  const travel = size.width * 0.34
  const ballLeft = left + size.width / 2 - travel / 2 + travel * at
  const half = stamps.ball.width / 2

  // A ball that rests in an off slot is dim, so the words stand out.
  pen.globalAlpha = 0.17 + 0.83 * at
  pen.drawImage(stamps.ball, ballLeft - half, top + size.height / 2 - half)
  pen.globalAlpha = 1
}

// A still wall with its words, for the picture that a buyer keeps.
export function drawStillWall(
  pen: CanvasRenderingContext2D,
  wall: Wall,
  box: { left: number; top: number; width: number; height: number },
) {
  const width = box.width / wall.columns
  const height = Math.min(box.height / wall.rows, width * 0.75)
  const size = { width, height }
  const stamps = paintStamps(size)
  const firstTop = box.top + (box.height - height * wall.rows) / 2

  for (const [place, isLit] of wall.lit.entries()) {
    const column = place % wall.columns
    const row = Math.floor(place / wall.columns)

    drawSwitch({
      pen,
      stamps,
      size,
      left: box.left + column * width,
      top: firstTop + row * height,
      at: Number(isLit),
    })
  }
}

export function startSwitchWall(canvas: HTMLCanvasElement) {
  const pen = canvas.getContext('2d')
  const toggles: Toggle[] = []
  let columns = 0
  let size = { width: 1, height: 1 }
  let firstTop = 0
  let firstLeft = 0
  let stamps: Stamps | null = null
  let frame = 0
  let lastMoment = 0
  let isCalm = false
  // Time to draw the slowest tenth of frames is read from these, in tests.
  const frameTimes: number[] = []

  function readDistance(place: number, x: number, y: number) {
    const column = place % columns
    const row = Math.floor(place / columns)
    const switchX = firstLeft + (column + 0.5) * size.width
    const switchY = firstTop + (row + 0.5) * size.height

    return Math.hypot(switchX - x, switchY - y)
  }

  function drawFrame(moment: number) {
    frame = 0

    if (pen == null || stamps == null) {
      return
    }

    const startedAt = performance.now()
    const seconds = Math.min(0.05, (moment - lastMoment) / 1000)
    let isMoving = false

    lastMoment = moment

    for (const [place, toggle] of toggles.entries()) {
      if (moment >= toggle.changesAt) {
        toggle.wordsOn = toggle.nextWordsOn
      }

      const isFlipped = moment >= toggle.flipFrom && moment < toggle.flipUntil
      const goal = Number(toggle.wordsOn != isFlipped)
      const step = seconds / TRAVEL_SECONDS

      if (isCalm) {
        toggle.at = goal
      } else if (toggle.at < goal) {
        toggle.at = Math.min(goal, toggle.at + step)
      } else {
        toggle.at = Math.max(goal, toggle.at - step)
      }

      const isWaiting = toggle.wordsOn != toggle.nextWordsOn

      if (toggle.at != goal || isWaiting || moment < toggle.flipUntil) {
        isMoving = true
      }

      if (toggle.at == toggle.drawnAt) {
        continue
      }

      const column = place % columns
      const row = Math.floor(place / columns)
      const left = firstLeft + column * size.width
      const top = firstTop + row * size.height

      pen.clearRect(left, top, size.width, size.height)
      drawSwitch({ pen, stamps, size, left, top, at: toggle.at })
      toggle.drawnAt = toggle.at
    }

    frameTimes.push(performance.now() - startedAt)

    if (frameTimes.length > 120) {
      frameTimes.shift()
    }

    canvas.dataset['frameMilliseconds'] = String(Math.max(...frameTimes))
    canvas.dataset['switches'] = String(toggles.length)

    if (isMoving) {
      wake()
    }
  }

  function wake() {
    if (frame == 0) {
      frame = requestAnimationFrame(drawFrame)
    }
  }

  function readPixels(clientX: number, clientY: number) {
    const box = canvas.getBoundingClientRect()
    const scale = canvas.width / box.width

    return { x: (clientX - box.left) * scale, y: (clientY - box.top) * scale }
  }

  return {
    // The words change in a wave that runs out from one point of the page.
    show(
      wall: Wall,
      wave: { x: number; y: number; delay: number; isCalm: boolean },
    ) {
      const box = canvas.getBoundingClientRect()
      const density = Math.min(window.devicePixelRatio, 2)

      canvas.width = Math.round(box.width * density)
      canvas.height = Math.round(box.height * density)
      columns = wall.columns
      isCalm = wave.isCalm

      // Whole pixels, so one switch can be wiped without touching the next.
      const width = Math.floor(canvas.width / wall.columns)
      const tallest = Math.floor(canvas.height / wall.rows)
      const height = Math.min(tallest, Math.round(width * 0.75))

      size = { width, height }
      firstLeft = Math.floor((canvas.width - width * wall.columns) / 2)
      firstTop = Math.floor((canvas.height - height * wall.rows) / 2)
      stamps = paintStamps(size)
      toggles.length = wall.lit.length

      const origin = readPixels(wave.x, wave.y)
      const now = performance.now()

      for (const [place, isLit] of wall.lit.entries()) {
        const distance = readDistance(place, origin.x, origin.y) / density
        let changesAt =
          now + wave.delay + (distance / WAVE_PIXELS_PER_SECOND) * 1000

        if (isCalm) {
          changesAt = now
        }

        const toggle = toggles[place] ?? {
          at: 0,
          drawnAt: -1,
          wordsOn: false,
          nextWordsOn: false,
          changesAt: 0,
          flipFrom: 0,
          flipUntil: 0,
        }

        // The canvas is new, so every switch is drawn once.
        toggle.drawnAt = -1
        toggle.nextWordsOn = isLit
        toggle.changesAt = changesAt
        toggles[place] = toggle
      }

      lastMoment = now
      wake()
    },

    brush(clientX: number, clientY: number) {
      if (isCalm) {
        return
      }

      const point = readPixels(clientX, clientY)
      const reach = size.width * 1.7
      const now = performance.now()

      for (const [place, toggle] of toggles.entries()) {
        if (readDistance(place, point.x, point.y) < reach) {
          toggle.flipFrom = now
          toggle.flipUntil = now + HAND_MILLISECONDS
        }
      }

      wake()
    },

    // The pressed switch stays over for a moment, and a ring leaves it.
    press(clientX: number, clientY: number) {
      const point = readPixels(clientX, clientY)
      const now = performance.now()

      for (const [place, toggle] of toggles.entries()) {
        const distance = readDistance(place, point.x, point.y)

        if (distance < size.height * 0.6) {
          toggle.flipFrom = now
          toggle.flipUntil = now + PRESS_MILLISECONDS
        } else if (isCalm == false) {
          const reachedAt = now + (distance / canvas.width) * 1100

          toggle.flipFrom = reachedAt
          toggle.flipUntil = reachedAt + RING_MILLISECONDS
        }
      }

      wake()
    },

    stop() {
      cancelAnimationFrame(frame)
    },
  }
}
