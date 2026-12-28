import {
  Fragment,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from 'react'
import type { ScreenInsets } from 'touchmade/screen-frame'
import type { ThemeMode } from 'touchmade/theme-toggle'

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
  // For a walk that needs another hint on every screen, such as a code to type.
  // Call it before the first drawing, in a layout effect.
  onHintChange: (hint: string) => void
  // For an app that has its own light and dark. Null follows the page.
  onThemeChange: (themeMode: ThemeMode | null) => void
}

interface WalkPhoneProps {
  // What to try on the first screen. A walk can bring its own hints instead.
  hint?: string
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
  const [walkHint, setWalkHint] = useState<string | undefined>(undefined)
  const [themeMode, setThemeMode] = useState<ThemeMode | null>(null)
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

  // The same function every time: a window tells its stage only about news.
  const startAgain = useCallback(function startAgain() {
    setStartCount(function addOne(countBefore) {
      return countBefore + 1
    })
  }, [])

  return (
    <ScreenPhone
      hasLightSigns={hasLightSigns}
      hint={hint}
      isFull={true}
      themeMode={themeMode}
      walkHint={walkHint}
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
          onHintChange: setWalkHint,
          onThemeChange: setThemeMode,
        })}
      </Fragment>
    </ScreenPhone>
  )
}
