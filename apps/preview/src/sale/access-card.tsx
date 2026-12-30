import { type PointerEvent, useState } from 'react'

import copy from '@/copy/thank-you.json'

const PORTAL = 'https://polar.sh/touchmade/portal'
// How far the card leans toward the hand, in degrees.
const MOST_LEAN = 14
// The edge of the slab is drawn as thin plates, one behind the other.
const EDGE_PLATES = [2, 4, 6, 8, 10, 12, 14, 16]
// The key of the brand mark, the same points as in the kit.
const MARK_KEY =
  'M28 14H36.1C28.7 28.3 31.4 45.8 42.8 57.2C54.2 68.6 71.7 71.3 86 63.9V72C86 79.7 79.7 86 72 86H28C20.3 86 14 79.7 14 72V28C14 20.3 20.3 14 28 14Z'

// Lifetime access as a thing to hold. It leans to the hand under one lamp, and
// its back carries what the buyer needs next.
export function AccessCard() {
  const [isTurned, setIsTurned] = useState(false)
  const [hasCopied, setHasCopied] = useState(false)

  const command = copy.steps.at(-1)?.command ?? ''

  function handleTurn() {
    setIsTurned(isTurned == false)
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(command)
    setHasCopied(true)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const holder = event.currentTarget
    const box = holder.getBoundingClientRect()
    const across = (event.clientX - box.left) / box.width
    const down = (event.clientY - box.top) / box.height
    const leanY = (across - 0.5) * 2 * MOST_LEAN
    const leanX = (0.5 - down) * 2 * MOST_LEAN

    holder.style.setProperty('--lean-x', `${leanX}deg`)
    holder.style.setProperty('--lean-y', `${leanY}deg`)
    holder.style.setProperty('--glare-x', `${across * 100}%`)
    holder.style.setProperty('--glare-y', `${down * 100}%`)
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.removeAttribute('style')
  }

  let turnLabel = copy.card.turn

  if (isTurned) {
    turnLabel = copy.card.turnBack
  }

  let copyLabel = copy.card.copy

  if (hasCopied) {
    copyLabel = copy.card.copied
  }

  return (
    <>
      <div
        className="card-holder"
        onPointerCancel={handlePointerLeave}
        onPointerLeave={handlePointerLeave}
        onPointerMove={handlePointerMove}
      >
        <div className="card-lean">
          <div className="card-turn" data-turned={isTurned}>
            {EDGE_PLATES.map(function drawPlate(depth) {
              return (
                <span
                  key={depth}
                  aria-hidden="true"
                  className="card-edge"
                  style={{
                    transform: `translateZ(-${depth}px) translateY(${depth / 3}px)`,
                  }}
                />
              )
            })}

            <button
              aria-label={`${copy.card.label}. ${copy.card.turn}`}
              className="card-face card-front"
              inert={isTurned}
              type="button"
              onClick={handleTurn}
            >
              <span className="card-name">{copy.card.brand}</span>
              <svg
                aria-hidden="true"
                className="card-mark"
                viewBox="0 -6 100 100"
              >
                <defs>
                  <radialGradient cx="0.35" cy="0.28" id="dot-gloss" r="0.8">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="0.45" stopColor="#dfe6ff" />
                    <stop offset="1" stopColor="#8fa3ee" />
                  </radialGradient>
                </defs>
                <path d={MARK_KEY} fill="#0c1c6b" transform="translate(0 6)" />
                <path d={MARK_KEY} fill="#ffffff" />
                <circle cx="69" cy="33" fill="#0c1c6b55" r="19" />
                <circle cx="69" cy="28" fill="url(#dot-gloss)" r="19" />
              </svg>
              <span className="card-title">{copy.card.label}</span>
            </button>

            <div className="card-face card-back" inert={isTurned == false}>
              <strong>{copy.card.backTitle}</strong>
              <ol>
                {copy.steps.map(function showStep({ name, command }, place) {
                  return (
                    <li key={name}>
                      <b>{name}</b>
                      <span>{copy.card.lines[place]}</span>
                      {command != null && <code>{command}</code>}
                    </li>
                  )
                })}
              </ol>
              <div className="card-actions">
                <button type="button" onClick={handleCopy}>
                  {copyLabel}
                </button>
                <a href={PORTAL}>{copy.portal}</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button className="card-flip" type="button" onClick={handleTurn}>
        {turnLabel}
      </button>
    </>
  )
}
