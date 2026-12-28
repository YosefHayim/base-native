import { Fragment, type ReactNode, useContext, useState } from 'react'
import type { ScreenInsets } from 'touchmade/screen-frame'

import type { MovesLike } from '@/walks/screen-movements'

import { FULL_PHONE_INSETS } from './phone-stage'
import { ScreenPhone } from './screen-phone'
import { ScreenGroundContext } from './stage/stage-state'

interface WalkSettings {
  insets: ScreenInsets
  onLightSignsChange: (hasLightSigns: boolean) => void
  onAwayChange: (isAway: boolean) => void
  movesLike: MovesLike
  onBackChange?: (goBack: (() => void) | null) => void
}

interface WalkPhoneProps {
  // What to try on the first screen.
  hint: string
  showWalk: (settings: WalkSettings) => ReactNode
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

// A phone with a small living app on it. Whoever has walked away from its first
// screen can start again.
export function WalkPhone({ hint, showWalk }: WalkPhoneProps) {
  const ground = useContext(ScreenGroundContext)
  const [startCount, setStartCount] = useState(0)
  const [isAway, setIsAway] = useState(false)
  const [hasLightSigns, setHasLightSigns] = useState(false)
  let insets = FULL_PHONE_INSETS
  let movesLike: MovesLike = 'iphone'

  if (ground?.kind == 'phone') {
    movesLike = ground.device
  }

  // A tablet and a browser keep their own bars above the app.
  if (ground?.kind == 'window') {
    insets = NO_INSETS
  }

  if (ground?.kind == 'window' && ground.device == 'web') {
    movesLike = 'web'
  }

  function startAgain() {
    setStartCount(startCount + 1)
  }

  return (
    <ScreenPhone
      hasLightSigns={hasLightSigns}
      hint={hint}
      isFull={true}
      {...(isAway && { onStartAgain: startAgain })}
    >
      <Fragment key={startCount}>
        {showWalk({
          insets,
          movesLike,
          ...(ground?.kind == 'window' &&
            ground.onBackChange != null && {
              onBackChange: ground.onBackChange,
            }),
          onLightSignsChange: setHasLightSigns,
          onAwayChange: setIsAway,
        })}
      </Fragment>
    </ScreenPhone>
  )
}
