import { type PointerEvent, useState } from 'react'
import { BrandMark } from 'touchmade/brand-mark'

import copy from '@/copy/thank-you.json'

const STEP_COUNT = copy.steps.length

// One heavy key on a dark stage. Each press lights a quarter of the ring around
// it and tells the next thing that happens after a purchase.
export function LifetimeKey() {
  const [pressCount, setPressCount] = useState(0)

  function handlePress() {
    if (pressCount == STEP_COUNT) {
      setPressCount(0)
      return
    }

    setPressCount(pressCount + 1)
  }

  // The light over the stage follows the hand.
  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const stage = event.currentTarget
    const box = stage.getBoundingClientRect()

    stage.style.setProperty('--light-x', `${event.clientX - box.left}px`)
    stage.style.setProperty('--light-y', `${event.clientY - box.top}px`)
  }

  const isComplete = pressCount == STEP_COUNT
  const shownStep = copy.steps[pressCount - 1]

  return (
    <div className="key-stage" onPointerMove={handlePointerMove}>
      <div className="key-well">
        <svg aria-hidden="true" className="key-ring" viewBox="0 0 100 100">
          {copy.steps.map(function drawQuarter({ name }, place) {
            let lamp = ''

            if (place < pressCount) {
              lamp = 'lit'
            }

            return (
              <circle
                key={name}
                className={lamp}
                cx="50"
                cy="50"
                pathLength="360"
                r="47"
                transform={`rotate(${place * 90 - 86} 50 50)`}
              />
            )
          })}
        </svg>

        <button
          aria-label={`${copy.key.label}. ${copy.key.press}`}
          className="key-cap"
          data-complete={isComplete}
          type="button"
          onClick={handlePress}
        >
          <span className="key-face">
            {isComplete && <b>{copy.key.engraved}</b>}
            {isComplete == false && <BrandMark />}
          </span>
        </button>
      </div>

      <div aria-live="polite" className="key-says">
        {shownStep == null && <p>{copy.key.press}</p>}
        {shownStep != null && (
          <>
            <strong>{shownStep.name}</strong>
            {shownStep.command != null && <code>{shownStep.command}</code>}
            {isComplete && <p>{copy.key.again}</p>}
          </>
        )}
      </div>
    </div>
  )
}
