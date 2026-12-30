import { Bubble, BubbleContent } from 'touchmade/bubble'

import words from '@/copy/pricing.json'
import { writeFacts } from '@/legal/facts'

import { screenCount } from './booking-app/screens'
import { BOOKING_COMPONENT_COUNT } from './used-components'

const copy = words.assistant

const numbers = [
  { count: screenCount, line: copy.screens },
  { count: BOOKING_COMPONENT_COUNT, line: copy.parts },
  { count: words.moments.list.length, line: copy.moments },
]

// The strongest doubts of a buyer who has an AI assistant, answered in the open.
export function WithAssistant() {
  return (
    <section className="pitch" id="pricing-assistant">
      <div className="pitch-words">
        <h2>{copy.title}</h2>
        <p>{copy.line}</p>

        <ul id="pricing-numbers">
          {numbers.map(function showNumber({ count, line }) {
            return (
              <li key={line}>
                <b>{count}</b>
                <span>{line}</span>
              </li>
            )
          })}
        </ul>

        <h3>{copy.promptTitle}</h3>
        <small>{copy.promptLine}</small>
        <Bubble align="start">
          <BubbleContent>{copy.prompt}</BubbleContent>
        </Bubble>
      </div>

      <div id="pricing-doubts">
        {copy.doubts.map(function showDoubt({ doubt, answer }) {
          return (
            <div key={doubt}>
              <h3>{doubt}</h3>
              <p>{answer}</p>
            </div>
          )
        })}

        <dl>
          {copy.shelves.map(function showShelf({ name, holds }) {
            return (
              <div key={name}>
                <dt>{writeFacts(name)}</dt>
                <dd>{holds}</dd>
              </div>
            )
          })}
        </dl>
      </div>
    </section>
  )
}
