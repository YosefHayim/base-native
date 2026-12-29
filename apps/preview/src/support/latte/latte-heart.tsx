import { useDirection } from 'touchmade/direction'

import {
  CloseButton,
  type LookProps,
  SupportButton,
  SupportText,
} from '../look-parts'
import { usePlayedProgress } from '../use-played-progress'
import { supportWords } from '../words'
import { CoffeeCup, CupPaints } from './coffee-cup'
import { MilkPitcher } from './milk-pitcher'
import {
  readMilkRings,
  readPitcherPresence,
  readPourPoint,
  readStreamWidth,
} from './milk-pour'

// A cup of coffee from above. Milk is poured in, ring by ring, and one pull
// makes it a heart. The heart beats for whoever points at the button.
export function LatteHeart({ copiedNames, supportPage, onLeave }: LookProps) {
  const words = supportWords[useDirection()]
  const pour = usePlayedProgress({
    isPlaying: true,
    waitMilliseconds: 700,
    milliseconds: 4200,
  })

  return (
    <section aria-label={words.invitation} className="support-card latte">
      <svg
        aria-hidden="true"
        className="latte-scene"
        height="232"
        viewBox="-170 -116 340 232"
        width="340"
      >
        <CupPaints />
        <CoffeeCup rings={readMilkRings(pour)} />
        <g opacity={readPitcherPresence(pour)}>
          <MilkPitcher
            pourPoint={readPourPoint(pour)}
            streamWidth={readStreamWidth(pour)}
          />
        </g>
      </svg>

      <CloseButton onClose={onLeave} />
      <SupportText copiedCount={copiedNames.length} />
      <SupportButton supportPage={supportPage} onOpen={onLeave} />
    </section>
  )
}
