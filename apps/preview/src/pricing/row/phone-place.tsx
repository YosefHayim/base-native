import { type CSSProperties, memo } from 'react'
import { View } from 'react-native'
import words from '@/copy/pricing.json'
import { BuiltPicture, useLatePart } from '@/docs/window/late-part'
import {
  AndroidDevice,
  IphoneDevice,
  PHONE_HEIGHT,
  PHONE_WIDTH,
} from '@/home/phone-device'

import { loadedScreens } from '@/pricing/booking-app/loaded-screens'
import type { AppScreenId } from '@/pricing/booking-app/screen-loaders'
import { clientScreens, ownerScreens } from '@/pricing/booking-app/screens'
import type {
  AppScreenProps,
  Story,
  StoryStep,
} from '@/pricing/booking-app/story'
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
  // It stands in the window when the page opens.
  isShownFirst: boolean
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
  isShownFirst,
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

  const { id, hasLightSigns = false } = rowPlace.screen

  const screen = (
    <LateScreen
      id={id}
      border={pickBorder(rowPlace.side)}
      business={business}
      isShownFirst={isShownFirst}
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
              {screen}
            </IphoneDevice>
          )}
          {rowPlace.side == 'owner' && (
            <AndroidDevice isFull={true} isStraight={true}>
              {screen}
            </AndroidDevice>
          )}
        </View>
      </div>
      <p className="pricing-name">{words.names[id]}</p>
    </div>
  )
})

interface LateScreenProps extends AppScreenProps {
  id: AppScreenId
  border: number
  isShownFirst: boolean
}

// A screen is a script of its own. The first ones are pictures from the build
// until theirs is there.
function LateScreen({
  id,
  border,
  isShownFirst,
  ...screenProps
}: LateScreenProps) {
  const { Part: Screen, showPart: showScreen } = useLatePart({
    parts: loadedScreens,
    name: id,
    isShownFirst,
    isLeftOut: false,
  })

  if (Screen == null) {
    return (
      <BuiltPicture
        key="picture"
        className="pricing-screen"
        isNear={true}
        name={id}
        parts={loadedScreens}
        style={writeScreenSize(border)}
        onArrival={showScreen}
      />
    )
  }

  return (
    <div
      key="screen"
      className="pricing-screen"
      style={writeScreenSize(border)}
    >
      <Screen {...screenProps} />
    </div>
  )
}

function pickBorder(side: 'client' | 'owner') {
  if (side == 'client') {
    return IPHONE_BORDER
  }

  return ANDROID_BORDER
}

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
