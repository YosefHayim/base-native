import { type ComponentType, lazy, useState } from 'react'

import { WhenInReach } from './when-in-reach'
import words from './words.json'

const { ask } = words

const PART_HEIGHT = 520

const askedParts: Record<string, ComponentType> = {
  calendar: lazy(async function loadPart() {
    const part = await import('@/examples/dates-and-times/date-picker-showcase')

    return { default: part.DatePickerShowcase }
  }),
  chat: lazy(async function loadPart() {
    const part = await import('@/examples/chat/chat-input-showcase')

    return { default: part.ChatInputShowcase }
  }),
  rating: lazy(async function loadPart() {
    const part = await import('@/examples/choices/rating-showcase')

    return { default: part.RatingShowcase }
  }),
}

export function AskAssistant() {
  const [asked, setAsked] = useState('calendar')

  const request = ask.requests.find(function isAsked({ part }) {
    return part == asked
  })
  const Part = askedParts[asked]

  return (
    <section className="rows-section" id="next-ask">
      <div>
        <h2>{ask.title}</h2>
        <p className="next-line">{ask.line}</p>

        <div id="next-requests">
          {ask.requests.map(function showRequest({ text, part }) {
            return (
              <button
                aria-pressed={part == asked}
                key={part}
                onClick={function askForThis() {
                  setAsked(part)
                }}
                type="button"
              >
                {text}
              </button>
            )
          })}
        </div>
      </div>

      <figure>
        <code>{request?.command}</code>
        <WhenInReach height={PART_HEIGHT} key={asked}>
          {Part != null && <Part />}
        </WhenInReach>
        <figcaption>{ask.label}</figcaption>
      </figure>
    </section>
  )
}
