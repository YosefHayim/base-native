import { type ChangeEvent, type CSSProperties, useState } from 'react'

import words from '@/copy/pricing.json'

import { firstServices } from './booking-app/salon'
import { writePrice } from './booking-app/story'
import type { Business } from './business'
import { LivePhone } from './live-phone'

const copy = words.compare

// The same moment twice: a plain draft of our own lies over the real screen.
export function Compare({ business }: { business: Business }) {
  const [plainShare, setPlainShare] = useState(50)

  function handleDrag(event: ChangeEvent<HTMLInputElement>) {
    setPlainShare(Number(event.target.value))
  }

  const splitLook = { '--plain': `${plainShare}%` } as CSSProperties

  return (
    <section className="pitch" id="pricing-compare">
      <div className="pitch-words">
        <h2>{copy.title}</h2>
        <p>{copy.line}</p>
      </div>

      <div className="pitch-show" style={splitLook}>
        <div className="pitch-sides" dir="ltr">
          <span>{copy.plainSide}</span>
          <span>{copy.designedSide}</span>
        </div>

        <LivePhone business={business} screenId="services">
          <PlainDraft />
        </LivePhone>

        <input
          aria-label={copy.label}
          dir="ltr"
          max={100}
          min={0}
          type="range"
          value={plainShare}
          onChange={handleDrag}
        />
      </div>
    </section>
  )
}

function PlainDraft() {
  return (
    <div aria-hidden={true} id="pricing-plain">
      <div id="pricing-plain-inside">
        <strong>{copy.plainTitle}</strong>
        <p>{copy.plainLine}</p>
        {firstServices.map(function showService({ name, price }) {
          return (
            <div key={name}>
              <b>{name}</b>
              <span>{writePrice(price)}</span>
            </div>
          )
        })}
        <em>{copy.plainButton}</em>
      </div>
    </div>
  )
}
