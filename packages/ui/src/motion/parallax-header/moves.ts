interface HeaderSize {
  height: number
  barHeight: number
}

interface PictureMove {
  height: number
  isMotionReduced: boolean
}

const PULL_LIMIT = 160

// How far the page scrolls until the picture is exactly as high as the bar.
export function readMeltDistance({ height, barHeight }: HeaderSize): number {
  return Math.max(height - barHeight, 1)
}

// Up, the picture goes half as fast as the page. Pulled down, it grows from its
// middle by what was pulled, and half of that brings its top back to the edge.
export function describePictureMove({ height, isMotionReduced }: PictureMove) {
  if (isMotionReduced) {
    return {
      scrolled: [-height, 0, height],
      pulledPlaces: [0, 0, 0],
      sizes: [1, 1, 1],
      trailingPlaces: [0, 0, 0],
    }
  }

  return {
    scrolled: [-height, 0, height],
    pulledPlaces: [-height / 2, 0, 0],
    sizes: [2, 1, 1],
    trailingPlaces: [0, 0, height / 2],
  }
}

// The further it is pulled, the less it gives.
export function resistHeaderPull(fingerDistance: number): number {
  if (fingerDistance <= 0) {
    return 0
  }

  return PULL_LIMIT * (1 - Math.exp(-fingerDistance / (PULL_LIMIT * 1.8)))
}

// The line under the title goes first, before the title sinks onto it. The bar
// appears in the last part of the way, when the picture is nearly gone.
export function describeMelt(meltDistance: number) {
  return {
    description: [0, meltDistance * 0.26],
    veil: [meltDistance * 0.35, meltDistance],
    bar: [meltDistance * 0.86, meltDistance],
    ink: [meltDistance * 0.62, meltDistance * 0.72],
  }
}
