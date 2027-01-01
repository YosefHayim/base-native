import { type SyntheticEvent, useRef } from 'react'

const FLIGHT_MILLISECONDS = 560
const PAUSE_BETWEEN_PULSES = 160

interface Point {
  x: number
  y: number
}

function readMiddle(element: Element, stage: Element): Point {
  const box = element.getBoundingClientRect()
  const stageBox = stage.getBoundingClientRect()

  return {
    x: box.left + box.width / 2 - stageBox.left,
    y: box.top + box.height / 2 - stageBox.top,
  }
}

// A light in the brand color that leaves the control somebody touched and lands
// in the phone, which answers with a small beat.
export function usePulse() {
  const sparks = useRef<HTMLDivElement>(null)
  const phone = useRef<HTMLDivElement>(null)
  const touched = useRef<Element | null>(null)
  const lastSentAt = useRef(0)

  function rememberTouched(event: SyntheticEvent) {
    if (event.target instanceof Element) {
      touched.current = event.target
    }
  }

  function sendPulse() {
    const room = sparks.current
    const target = phone.current
    const source = touched.current

    if (room == null || target == null || source == null) {
      return
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    // A dial that turns would otherwise send one for every degree.
    if (performance.now() - lastSentAt.current < PAUSE_BETWEEN_PULSES) {
      return
    }

    lastSentAt.current = performance.now()

    const from = readMiddle(source, room)
    const to = readMiddle(target, room)
    const spark = document.createElement('i')
    room.append(spark)

    const flight = spark.animate(
      [
        { translate: `${from.x}px ${from.y}px`, scale: 1, opacity: 1 },
        { translate: `${to.x}px ${to.y}px`, scale: 2.2, opacity: 0.8 },
        { translate: `${to.x}px ${to.y}px`, scale: 9, opacity: 0 },
      ],
      { duration: FLIGHT_MILLISECONDS, easing: 'cubic-bezier(.45,0,.2,1)' },
    )

    flight.onfinish = function removeSpark() {
      spark.remove()
    }

    target.animate([{ scale: 1 }, { scale: 1.035 }, { scale: 1 }], {
      duration: 420,
      delay: FLIGHT_MILLISECONDS / 2,
      easing: 'ease-out',
    })
  }

  return {
    sparksRef: sparks,
    phoneRef: phone,
    rememberTouched,
    sendPulse,
  }
}
