import { CoffeeCup, CupPaints } from './coffee-cup'
import { MilkPitcher } from './milk-pitcher'
import {
  readMilkRings,
  readPitcherPresence,
  readPourPoint,
  readStreamWidth,
} from './milk-pour'
import { usePlayedPour } from './use-played-pour'

// A cup of coffee from above. Milk is poured in, ring by ring, and one pull
// makes it a heart. It beats once when it is finished, and again for whoever
// points at the button.
export function LatteHeart() {
  const pour = usePlayedPour()

  return (
    <svg
      aria-hidden="true"
      className="latte"
      data-finished={pour == 1}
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
  )
}
