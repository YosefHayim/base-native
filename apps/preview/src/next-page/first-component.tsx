import { lazy, useState } from 'react'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import { ActionLink } from '@/docs/shell/action-link'
import { CopyCommand } from '@/home/copy-command'

import { OfferRules } from './offer-rules'
import { WhenInReach } from './when-in-reach'
import words from './words.json'

const { first } = words

const PHONE_HEIGHT = 650

const FirstScreenPhone = lazy(async function loadPhone() {
  return { default: (await import('./first-screen-phone')).FirstScreenPhone }
})

// The end of the page: each chosen part lands in the phone and joins the one
// command that adds them all.
export function FirstComponent() {
  const [chosenParts, setChosenParts] = useState(['chip-group'])

  function togglePart(partName: string) {
    setChosenParts(function addOrRemove(knownParts) {
      if (knownParts.includes(partName)) {
        return knownParts.filter(function isAnother(knownPart) {
          return knownPart != partName
        })
      }

      return [...knownParts, partName]
    })
  }

  const hasParts = chosenParts.length > 0
  const command = `${first.command} ${chosenParts.join(' ')}`

  return (
    <section className="rows-section" id="next-first">
      <OfferRules />

      <div id="next-first-words">
        <h2>{first.title}</h2>
        <p className="next-line">{first.line}</p>

        <fieldset aria-label={first.partsLabel} id="next-first-parts">
          {first.parts.map(function showPart({ name, label }) {
            const isChosen = chosenParts.includes(name)

            return (
              <button
                aria-pressed={isChosen}
                key={name}
                onClick={function toggleThisPart() {
                  togglePart(name)
                }}
                type="button"
              >
                <span>{label}</span>
                {isChosen && (
                  <Icon
                    color={design.foreground}
                    height={18}
                    name="check"
                    width={18}
                  />
                )}
                {isChosen == false && (
                  <Icon
                    color={design.mutedForeground}
                    height={18}
                    name="plus"
                    width={18}
                  />
                )}
              </button>
            )
          })}
        </fieldset>

        <div id="next-first-command">
          {hasParts && <CopyCommand command={command} />}
          {hasParts == false && <p className="next-line">{first.pick}</p>}
        </div>

        <ActionLink href="/getting-started" label={first.button} size="lg" />
      </div>

      <div id="next-first-phone">
        <WhenInReach height={PHONE_HEIGHT}>
          <FirstScreenPhone chosenParts={chosenParts} />
        </WhenInReach>
      </div>
    </section>
  )
}
