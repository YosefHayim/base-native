import { lazy, Suspense, useState } from 'react'

import { PhoneStage } from '@/docs/stages/phone-stage'
import { screenLoaders } from '@/pricing/booking-app/screen-loaders'
import {
  firstStory,
  goOnWithStory,
  type StoryStep,
} from '@/pricing/booking-app/story'
import { makeBusiness } from '@/pricing/business'

import { SAMPLE_GREEN } from './sample-green'
import words from './words.json'

const { demo } = words.access

const business = {
  ...makeBusiness(demo.business, 'green'),
  color: SAMPLE_GREEN,
}

const bookingScreens = (['services', 'time', 'pay', 'booked'] as const).map(
  function prepareScreen(id) {
    const Screen = lazy(async function loadScreen() {
      return { default: await screenLoaders[id]() }
    })

    return { id, Screen }
  },
)

const LAST_PLACE = bookingScreens.length - 1

// One phone that walks through a booking, from the service to the deposit.
export function BookingPhone() {
  const [story, setStory] = useState(firstStory)
  const [place, setPlace] = useState(0)

  function handleStep(step: StoryStep) {
    setStory(function goOn(knownStory) {
      return goOnWithStory(knownStory, step)
    })
  }

  function handleNext() {
    setPlace(Math.min(place + 1, LAST_PLACE))
  }

  function handleBack() {
    setPlace(Math.max(place - 1, 0))
  }

  return (
    <div id="front-booking-phone">
      <PhoneStage
        device="iphone"
        hasLightSigns={place == 0}
        isFull={true}
        width={280}
      >
        {bookingScreens.map(function showScreen({ id, Screen }, screenPlace) {
          if (screenPlace != place) {
            return null
          }

          return (
            <Suspense fallback={null} key={id}>
              <Screen
                business={business}
                onBack={handleBack}
                onNext={handleNext}
                onStep={handleStep}
                story={story}
              />
            </Suspense>
          )
        })}
      </PhoneStage>

      <fieldset aria-label={demo.stepsLabel}>
        {demo.steps.map(function showStep(stepName, stepPlace) {
          return (
            <button
              aria-pressed={stepPlace == place}
              key={stepName}
              onClick={function openStep() {
                setPlace(stepPlace)
              }}
              type="button"
            >
              {stepName}
            </button>
          )
        })}
      </fieldset>
    </div>
  )
}
