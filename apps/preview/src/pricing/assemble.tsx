import { Bubble, BubbleContent } from 'touchmade/bubble'

import words from '@/copy/pricing.json'

import type { Business } from './business'
import { LivePhone } from './live-phone'

const copy = words.build

// The main thought of the page: a request, and a screen that matches the others.
export function Assemble({ business }: { business: Business }) {
  return (
    <section className="pitch" id="pricing-assemble">
      <div className="pitch-words">
        <h2>{copy.title}</h2>
        <p>{copy.line}</p>

        <small>{copy.promptLine}</small>
        <Bubble align="start">
          <BubbleContent>{copy.prompt}</BubbleContent>
        </Bubble>
      </div>

      <div className="pitch-show">
        <LivePhone business={business} screenId="past" />
        <p>{copy.shown}</p>
      </div>
    </section>
  )
}
