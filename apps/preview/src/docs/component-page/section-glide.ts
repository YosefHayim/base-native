export const SCROLLER_ID = 'docs-scroller'

const LONGEST_GLIDE = 720
const SHORTEST_GLIDE = 320

let stopCurrentGlide: (() => void) | null = null

// Moves the page so that the section ends exactly under the bar. The person can
// take over at any moment with the wheel, a finger or a key.
export function glideToSection(sectionId: string, onArrival: () => void) {
  const scroller = document.getElementById(SCROLLER_ID)
  const section = document.getElementById(sectionId)

  if (scroller == null || section == null) {
    onArrival()

    return
  }

  stopCurrentGlide?.()

  const start = scroller.scrollTop
  const target = findPlace(scroller, section)
  const distance = Math.abs(target - start)

  if (prefersReducedMotion() || distance < 2) {
    scroller.scrollTop = target
    onArrival()

    return
  }

  const duration = Math.min(LONGEST_GLIDE, SHORTEST_GLIDE + distance / 6)
  const startTime = performance.now()
  let nextFrame = 0

  function stop() {
    cancelAnimationFrame(nextFrame)
    scroller?.removeEventListener('wheel', stop)
    scroller?.removeEventListener('touchstart', stop)
    stopCurrentGlide = null
    onArrival()
  }

  function moveOneFrame(time: number) {
    const progress = Math.min(1, Math.max(0, (time - startTime) / duration))

    if (scroller != null) {
      scroller.scrollTop = start + (target - start) * easeInAndOut(progress)
    }

    if (progress == 1) {
      stop()

      return
    }

    nextFrame = requestAnimationFrame(moveOneFrame)
  }

  scroller.addEventListener('wheel', stop, { passive: true })
  scroller.addEventListener('touchstart', stop, { passive: true })
  stopCurrentGlide = stop
  nextFrame = requestAnimationFrame(moveOneFrame)
}

function findPlace(scroller: HTMLElement, section: HTMLElement) {
  const roomAbove = Number.parseFloat(getComputedStyle(section).scrollMarginTop)
  const sectionTop = section.getBoundingClientRect().top
  const scrollerTop = scroller.getBoundingClientRect().top
  const placeInPage = scroller.scrollTop + sectionTop - scrollerTop - roomAbove
  const lastPlace = scroller.scrollHeight - scroller.clientHeight

  return Math.max(0, Math.min(placeInPage, lastPlace))
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function easeInAndOut(progress: number) {
  if (progress < 0.5) {
    return 4 * progress ** 3
  }

  return 1 - (2 - 2 * progress) ** 3 / 2
}
