import words from '@/copy/pricing.json'

import { Film } from './film'

const copy = words.booking

export function BookingShow({ canMove }: { canMove: boolean }) {
  return (
    <section aria-labelledby="pricing-booking-title" id="pricing-booking">
      <header>
        <h2 id="pricing-booking-title">{copy.title}</h2>
        <p>{copy.line}</p>
      </header>

      <div id="pricing-phones">
        {copy.films.map(function showPhone({ slug, name, line }) {
          return (
            <figure key={slug}>
              <Film
                canMove={canMove}
                shape="phone"
                slug={slug}
                title={`${name}: ${line}`}
              />
              <figcaption>
                <h3>{name}</h3>
                <p>{line}</p>
              </figcaption>
            </figure>
          )
        })}
      </div>
    </section>
  )
}
