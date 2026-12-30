import { useState } from 'react'

import type { AppScreenId } from './booking-app/screen-loaders'
import type { Business } from './business'
import { LivePhone } from './live-phone'
import { pickPlace } from './pick-place'

interface ScreenChoice {
  screen: string
  name: string
  line: string
}

interface ScreenChoicesProps {
  id: string
  copy: {
    title: string
    line: string
    stepsLabel: string
    list: ScreenChoice[]
  }
  business: Business
}

// Words with a list of moments, beside the working screen of the pressed one.
export function ScreenChoices({ id, copy, business }: ScreenChoicesProps) {
  const [place, setPlace] = useState(0)
  const shownChoice = pickPlace(copy.list, place)

  return (
    <section className="pitch pitch-choices" id={id}>
      <div className="pitch-words">
        <h2>{copy.title}</h2>
        <p>{copy.line}</p>

        <fieldset aria-label={copy.stepsLabel}>
          {copy.list.map(function showChoice({ name, line }, choicePlace) {
            return (
              <button
                aria-pressed={choicePlace == place}
                key={name}
                type="button"
                onClick={function openChoice() {
                  setPlace(choicePlace)
                }}
              >
                <b>{name}</b>
                <span>{line}</span>
              </button>
            )
          })}
        </fieldset>
      </div>

      <div className="pitch-show">
        <LivePhone
          business={business}
          screenId={shownChoice.screen as AppScreenId}
        />
      </div>
    </section>
  )
}
