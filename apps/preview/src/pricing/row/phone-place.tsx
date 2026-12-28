import { type CSSProperties, memo } from 'react'
import { View } from 'react-native'
import words from '@/copy/pricing.json'
import {
  AndroidDevice,
  IphoneDevice,
  PHONE_HEIGHT,
  PHONE_WIDTH,
} from '@/home/phone-device'

import { clientScreens, ownerScreens } from '@/pricing/booking-app/screens'
import type { Story, StoryStep } from '@/pricing/booking-app/story'
import type { Business } from '@/pricing/business'
import { readRowPlace } from './places'

interface PhonePlaceProps {
  place: number
  business: Business
  story: Story
  onStep: (step: StoryStep) => void
  isOpen: boolean
  // Where the open phone is, seen from this one.
  beside: 'before' | 'after' | 'none'
  // The one that Enter would open.
  isCurrent: boolean
  onWalk: (way: 1 | -1) => void
}

// An app is made for a screen this wide, and the drawn phone is smaller.
const SCREEN_WIDTH = 330
const IPHONE_BORDER = 10
const ANDROID_BORDER = 8

export const PhonePlace = memo(function PhonePlace({
  place,
  business,
  story,
  onStep,
  isOpen,
  beside,
  isCurrent,
  onWalk,
}: PhonePlaceProps) {
  const rowPlace = readRowPlace(place)
  const placeLook = { '--place': place } as CSSProperties

  function handleNext() {
    onWalk(1)
  }

  function handleBack() {
    onWalk(-1)
  }

  if (rowPlace.kind == 'side') {
    return (
      <div className="pricing-place" style={placeLook}>
        <SideWords side={rowPlace.side} />
      </div>
    )
  }

  const { Screen, id, hasLightSigns = false } = rowPlace.screen

  const screen = (
    <Screen
      business={business}
      story={story}
      onBack={handleBack}
      onNext={handleNext}
      onStep={onStep}
    />
  )

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset can't be laid out as one place of the row.
    <div
      aria-label={words.names[id]}
      className="pricing-place"
      data-beside={beside}
      data-current={isCurrent}
      data-open={isOpen}
      data-place={place}
      role="group"
      style={placeLook}
      tabIndex={-1}
    >
      <div className="pricing-phone" data-phone="">
        {/* The app speaks English, also where the page reads from right to left. */}
        <View dir="ltr" inert={isOpen == false}>
          {rowPlace.side == 'client' && (
            <IphoneDevice
              hasLightSigns={hasLightSigns}
              isFull={true}
              isStraight={true}
            >
              <div
                className="pricing-screen"
                style={writeScreenSize(IPHONE_BORDER)}
              >
                {screen}
              </div>
            </IphoneDevice>
          )}
          {rowPlace.side == 'owner' && (
            <AndroidDevice isFull={true} isStraight={true}>
              <div
                className="pricing-screen"
                style={writeScreenSize(ANDROID_BORDER)}
              >
                {screen}
              </div>
            </AndroidDevice>
          )}
        </View>
      </div>
      <p className="pricing-name">{words.names[id]}</p>
    </div>
  )
})

function writeScreenSize(border: number): CSSProperties {
  const scale = (PHONE_WIDTH - border * 2) / SCREEN_WIDTH

  return {
    width: SCREEN_WIDTH,
    height: (PHONE_HEIGHT - border * 2) / scale,
    transform: `scale(${scale})`,
  }
}

// Stands where the clients' screens begin, and where the owner's do.
function SideWords({ side }: { side: 'client' | 'owner' }) {
  if (side == 'client') {
    return (
      <div className="pricing-side">
        <h2>{words.clientSide}</h2>
        <p>
          {words.clientSideLine.replace(
            '{count}',
            String(clientScreens.length),
          )}
        </p>
      </div>
    )
  }

  return (
    <div className="pricing-side">
      <h2>{words.ownerSide}</h2>
      <p>
        {words.ownerSideLine.replace('{count}', String(ownerScreens.length))}
      </p>
    </div>
  )
}
