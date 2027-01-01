import { type ComponentRef, lazy, useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import { useIsNear } from '@/docs/card-pictures/use-is-near'
import { ActionLink } from '@/docs/shell/action-link'
import { CopyCommand } from '@/home/copy-command'

import { OfferRules } from './offer-rules'
import { WhenInReach } from './when-in-reach'
import words from './words.json'

const { first } = words

const PHONE_HEIGHT = 620
const BETWEEN_LANDINGS_MILLISECONDS = 320

const FirstScreenPhone = lazy(async function loadPhone() {
  return { default: (await import('./first-screen-phone')).FirstScreenPhone }
})

// The end of the page: the parts fly into the phone one after the other, and
// the chosen ones join the one command that adds them all.
export function FirstComponent() {
  const [chosenParts, setChosenParts] = useState(first.startParts)
  const [landedCount, setLandedCount] = useState(0)
  const phonePlace = useRef<ComponentRef<typeof View>>(null)
  const isInView = useIsNear(phonePlace, '-120px 0px')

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

  useEffect(
    function landNextPart() {
      if (isInView == false || landedCount >= chosenParts.length) {
        return
      }

      const landing = setTimeout(function landOne() {
        setLandedCount(landedCount + 1)
      }, BETWEEN_LANDINGS_MILLISECONDS)

      return function stopLanding() {
        clearTimeout(landing)
      }
    },
    [isInView, landedCount, chosenParts],
  )

  const shownParts = chosenParts.slice(0, landedCount)
  const hasParts = chosenParts.length > 0
  const command = `${first.command} ${chosenParts.join(' ')}`

  return (
    <section className="front-section" id="front-first">
      <OfferRules />

      <div id="front-first-words">
        <h2>{first.title}</h2>
        <p className="front-line">{first.line}</p>

        <fieldset aria-label={first.partsLabel} id="front-first-parts">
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

        <div id="front-first-command">
          {hasParts && <CopyCommand command={command} />}
          {hasParts == false && <p className="front-line">{first.pick}</p>}
        </div>

        <ActionLink href="/getting-started" label={first.button} size="lg" />
      </div>

      <View ref={phonePlace}>
        <div id="front-first-phone">
          <WhenInReach height={PHONE_HEIGHT}>
            <FirstScreenPhone shownParts={shownParts} />
          </WhenInReach>
        </div>
      </View>
    </section>
  )
}
