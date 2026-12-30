import { lazy, Suspense, useState } from 'react'

import { PhoneStage } from '@/docs/stages/phone-stage'
import { screenLoaders } from '@/pricing/booking-app/screen-loaders'
import {
  firstStory,
  goOnWithStory,
  type StoryStep,
} from '@/pricing/booking-app/story'
import { makeBusiness } from '@/pricing/business'

const business = makeBusiness('', '')

const bookingScreens = (['services', 'time', 'pay'] as const).map(
  function prepareScreen(id) {
    const Screen = lazy(async function loadScreen() {
      return { default: await screenLoaders[id]() }
    })

    return { id, Screen }
  },
)

function stayHere() {}

// Three screens of the template. What is chosen on one is true on the others.
export function BookingPhones() {
  const [story, setStory] = useState(firstStory)

  function handleStep(step: StoryStep) {
    setStory(function goOn(knownStory) {
      return goOnWithStory(knownStory, step)
    })
  }

  return (
    <div id="next-booking-phones">
      {bookingScreens.map(function showScreen({ id, Screen }) {
        return (
          <PhoneStage
            device="iphone"
            hasLightSigns={id == 'services'}
            isFull={true}
            key={id}
            width={236}
          >
            <Suspense fallback={null}>
              <Screen
                business={business}
                onBack={stayHere}
                onNext={stayHere}
                onStep={handleStep}
                story={story}
              />
            </Suspense>
          </PhoneStage>
        )
      })}
    </div>
  )
}
