import { type PointerEvent, useEffect, useRef, useState } from 'react'

import copy from '@/copy/thank-you.json'

import { savePicture } from './save-picture'
import { startSwitchWall } from './switch-wall'
import {
  composeWall,
  LONGEST_THANKED_NAME,
  readGlyphs,
  tidyName,
} from './wall-words'

// The card has landed by then.
const FIRST_WAVE_MILLISECONDS = 1400

interface ThankWallProps {
  canChangeName: boolean
  name: string
  date: string
  onNameChange: (name: string) => void
}

// The library says thank you: a wall of switches that spells it, with the name.
export function ThankWall({
  canChangeName,
  name,
  date,
  onNameChange,
}: ThankWallProps) {
  const [isChanging, setIsChanging] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wallRef = useRef<ReturnType<typeof startSwitchWall>>(null)
  const hasArrived = useRef(false)
  const [width, setWidth] = useState(0)

  const thankedName = tidyName(name)
  let words = copy.title

  if (readGlyphs(thankedName).length > 0) {
    words = `${copy.title} ${thankedName}`
  }

  const spoken = copy.wall.replace('{words}', words)

  function focusField(field: HTMLInputElement | null) {
    field?.focus({ preventScroll: true })
  }

  function handlePointerMove(event: PointerEvent) {
    wallRef.current?.brush(event.clientX, event.clientY)
  }

  function handlePointerDown(event: PointerEvent) {
    wallRef.current?.press(event.clientX, event.clientY)
  }

  function handleSave() {
    void savePicture({ name: thankedName, date })
  }

  useEffect(function buildWall() {
    const canvas = canvasRef.current

    if (canvas == null) {
      return
    }

    wallRef.current = startSwitchWall(canvas)

    const watcher = new ResizeObserver(function noteWidth() {
      setWidth(canvas.clientWidth)
    })

    watcher.observe(canvas)

    return function leaveWall() {
      watcher.disconnect()
      wallRef.current?.stop()
    }
  }, [])

  useEffect(
    function spellWords() {
      const canvas = canvasRef.current

      if (canvas == null || width == 0) {
        return
      }

      const isNarrow = width < 700
      let columns = 60
      const rows = 21

      if (isNarrow) {
        columns = 33
      }

      const wall = composeWall({ name: thankedName, columns, rows })
      const card = document.querySelector('.card-holder')
      const cardBox = card?.getBoundingClientRect()
      const canvasBox = canvas.getBoundingClientRect()
      let delay = 0

      if (hasArrived.current == false) {
        delay = FIRST_WAVE_MILLISECONDS
      }

      hasArrived.current = true
      wallRef.current?.show(wall, {
        x: (cardBox?.left ?? 0) + (cardBox?.width ?? width) / 2,
        y: canvasBox.top,
        delay,
        isCalm: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      })
    },
    [thankedName, width],
  )

  return (
    <>
      <div className="thank-hall">
        <canvas
          ref={canvasRef}
          aria-label={spoken}
          className="thank-wall"
          role="img"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
        />
      </div>

      <div className="thank-name">
        {isChanging && (
          <>
            <label htmlFor="thanked-name">{copy.field}</label>
            <input
              autoComplete="off"
              // The buyer asked for the field, so typing starts there.
              ref={focusField}
              dir="auto"
              id="thanked-name"
              maxLength={LONGEST_THANKED_NAME}
              spellCheck={false}
              value={name}
              onChange={function handleTyping(event) {
                onNameChange(event.target.value)
              }}
            />
          </>
        )}
        <button type="button" onClick={handleSave}>
          {copy.save}
        </button>
        {canChangeName && isChanging == false && (
          <button
            className="thank-change"
            type="button"
            onClick={function openField() {
              setIsChanging(true)
            }}
          >
            {copy.change}
          </button>
        )}
      </div>
    </>
  )
}
