import { useMemo, useRef, useState } from 'react'
import { createDesign } from 'touchmade/design'

import { usePageTheme } from '@/docs/theme/use-page-theme'

import type { DesignChoices } from './design-control'
import { ForwardStage } from './forward-stage'
import type { RowMotion } from './row-motion'
import { RowsDesign } from './rows-design'
import { RowsRules } from './rows-rules'
import { pickOppositeTheme, RowsScene } from './rows-scene'
import { SectionRules } from './section-rules'
import { SectionsBelow } from './sections-below'
import { shownParts } from './shown-parts'
import { useForward } from './use-forward'

const firstChoices: DesignChoices = { brand: '#2b50e2', corners: 'soft' }

export function FrontPage() {
  const [choices, setChoices] = useState(firstChoices)
  const pageTheme = usePageTheme()
  const dayMotion = useRef<RowMotion | null>(null)
  const nightMotion = useRef<RowMotion | null>(null)
  const motions = useMemo(function joinMotions() {
    return { day: dayMotion, night: nightMotion }
  }, [])
  const forward = useForward(motions)
  const { brand, corners } = choices

  const chosenDesign = useMemo(
    function createChosenDesign() {
      return createDesign({ brand, corners })
    },
    [brand, corners],
  )

  let forwardPart = null
  let forwardTheme = pageTheme

  if (forward.chosen != null) {
    const { side, partIndex } = forward.chosen

    forwardPart = shownParts[side][partIndex] ?? null

    if (side == 'night') {
      forwardTheme = pickOppositeTheme(pageTheme)
    }
  }

  return (
    <RowsDesign corners={corners} design={chosenDesign}>
      <RowsRules />
      <SectionRules />

      <RowsScene
        awaited={forward.awaited}
        choices={choices}
        motions={motions}
        onChoicesChange={setChoices}
        onOpen={forward.open}
      />

      <SectionsBelow design={chosenDesign} pageTheme={pageTheme} />

      <ForwardStage
        isOpen={forward.isOpen}
        isWaiting={forward.awaited != null}
        middleRef={forward.middleRef}
        part={forwardPart}
        themeMode={forwardTheme}
        wayBackRef={forward.wayBackRef}
        onArrival={forward.openAwaited}
        onClose={forward.close}
        onStep={forward.step}
      />
    </RowsDesign>
  )
}
