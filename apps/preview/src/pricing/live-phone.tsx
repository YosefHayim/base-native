import { type ReactNode, useReducer, useRef } from 'react'

import { useIsNear } from '@/docs/card-pictures/use-is-near'
import { PhoneStage } from '@/docs/stages/phone-stage'
import { BuiltPicture, useLatePart } from '@/docs/window/late-part'

import { loadedScreens } from './booking-app/loaded-screens'
import type { AppScreenId } from './booking-app/screen-loaders'
import { doNothing, firstStory, goOnWithStory } from './booking-app/story'
import type { Business } from './business'

interface LivePhoneProps {
  screenId: AppScreenId
  business: Business
  // Lies over the screen, inside the phone.
  children?: ReactNode
}

const PHONE_WIDTH_ON_PAGE = 300

// One working screen of the app on a phone. Its script comes when it is close.
export function LivePhone({ screenId, business, children }: LivePhoneProps) {
  const place = useRef<HTMLDivElement>(null)
  const isNear = useIsNear(place, '300px 0px')

  return (
    <div className="pitch-phone" dir="ltr" ref={place}>
      <PhoneStage device="iphone" isFull={true} width={PHONE_WIDTH_ON_PAGE}>
        <LiveScreen
          business={business}
          isNear={isNear}
          key={screenId}
          screenId={screenId}
        />
        {children}
      </PhoneStage>
    </div>
  )
}

interface LiveScreenProps {
  screenId: AppScreenId
  business: Business
  isNear: boolean
}

function LiveScreen({ screenId, business, isNear }: LiveScreenProps) {
  const [story, goOnWith] = useReducer(goOnWithStory, firstStory)
  const { Part: Screen, showPart } = useLatePart({
    parts: loadedScreens,
    name: screenId,
    isShownFirst: false,
    isLeftOut: true,
  })

  if (Screen == null) {
    return (
      <BuiltPicture
        className="pitch-screen"
        isNear={isNear}
        key="picture"
        name={screenId}
        parts={loadedScreens}
        onArrival={showPart}
      />
    )
  }

  return (
    <div className="pitch-screen" key="screen">
      <Screen
        business={business}
        story={story}
        onBack={doNothing}
        onNext={doNothing}
        onStep={goOnWith}
      />
    </div>
  )
}
