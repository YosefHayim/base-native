import { useEffect, useRef } from 'react'

import { startSwitchWall } from './switch-wall'

const COLUMNS = 60
const NARROW_COLUMNS = 33
const ROWS = 21

// The wall before there is anyone to thank: every switch off.
export function DarkWall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(function drawDarkSwitches() {
    const canvas = canvasRef.current

    if (canvas == null) {
      return
    }

    const wall = startSwitchWall(canvas)
    let columns = COLUMNS

    if (canvas.clientWidth < 700) {
      columns = NARROW_COLUMNS
    }

    const lit: boolean[] = Array(columns * ROWS).fill(false)

    wall.show(
      { columns, rows: ROWS, lit },
      { x: 0, y: 0, delay: 0, isCalm: true },
    )

    return function leaveWall() {
      wall.stop()
    }
  }, [])

  return (
    <div aria-hidden="true" className="thank-hall">
      <canvas ref={canvasRef} className="thank-wall" />
    </div>
  )
}
