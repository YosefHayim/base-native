import { useState } from 'react'

import { PhoneStage } from '@/docs/stages/phone-stage'

import { Choices } from './choices'
import { writeWithNumbers } from './comparison'
import { LivePart } from './live-part'
import type { LivePartName } from './live-parts'
import { StartButtons } from './start-buttons'
import words from './words.json'

const { hero } = words

const PHONE_WIDTH = 340
const SCREEN_HEIGHT = 700

const screens: { id: LivePartName; title: string }[] = [
  { id: 'today', title: hero.today },
  { id: 'messages', title: hero.messages },
  { id: 'checkout', title: hero.checkout },
  { id: 'profile', title: hero.profile },
]

export function Hero() {
  return (
    <section id="compare-hero">
      <h1>{hero.title}</h1>
      <p className="compare-line">{writeWithNumbers(hero.line)}</p>
      <StartButtons />
      <p id="compare-needs">{writeWithNumbers(hero.needs)}</p>

      <HeroStage />
      <div id="compare-stage-end" />
    </section>
  )
}

// Everything on it is a real component, and all of it can be used.
function HeroStage() {
  const [chosenId, setChosenId] = useState('today')

  return (
    <div id="compare-stage">
      <div className="compare-side">
        <LivePart height={300} name="card-wallet" />
        <LivePart height={300} name="departure-board" />
      </div>

      <div id="compare-phone">
        <PhoneStage device="iphone" width={PHONE_WIDTH}>
          {screens.map(function showChosen({ id }) {
            return (
              id == chosenId && (
                <LivePart height={SCREEN_HEIGHT} key={id} name={id} />
              )
            )
          })}
        </PhoneStage>

        <Choices
          choices={screens}
          chosenId={chosenId}
          label={hero.screens}
          onChoose={setChosenId}
        />
      </div>

      <div className="compare-side">
        <LivePart height={300} name="turning-medal" />
        <LivePart height={300} name="live-chart" />
      </div>
    </div>
  )
}
