import type {
  PressMovement,
  PressMovementProps,
} from 'touchmade/parts/press-movement'
import { Ink } from 'touchmade/press-movements/ink'
import { Jelly } from 'touchmade/press-movements/jelly'
import { Key } from 'touchmade/press-movements/key'
import { Liquid } from 'touchmade/press-movements/liquid'
import { Magnet } from 'touchmade/press-movements/magnet'

// Each press feel as a large key with a shape of its own. The movement is the
// kit's; only the size and the corners of its plate are changed here.
function makeLargeKey(Movement: PressMovement, corner: number): PressMovement {
  return function LargeKey(press: PressMovementProps) {
    const { plate } = press
    const largePlate = {
      ...plate,
      corner,
      height: KEY_HEIGHT,
      look: [plate.look, { height: KEY_HEIGHT, borderRadius: corner }],
    }

    return <Movement {...press} plate={largePlate} />
  }
}

const KEY_HEIGHT = 70

export const feelKeys = [
  { name: 'Liquid', movement: Liquid, large: makeLargeKey(Liquid, 22) },
  { name: 'Jelly', movement: Jelly, large: makeLargeKey(Jelly, 35) },
  { name: 'Magnet', movement: Magnet, large: makeLargeKey(Magnet, 14) },
  { name: 'Key', movement: Key, large: makeLargeKey(Key, 12) },
  { name: 'Ink', movement: Ink, large: makeLargeKey(Ink, 6) },
]

// What each key is made of, painted over it: water, gel, a pull, a cap, paper.
const materials = [
  '.front-key [role=button]{position:relative;display:block}',
  `.front-key [role=button]::after{content:'';position:absolute;inset:0;pointer-events:none}`,
  '.front-key[data-feel=Liquid] [role=button]::after{border-radius:22px;background:radial-gradient(120% 70% at 20% 118%,#ffffff40 0 55%,#0000 57%),radial-gradient(90% 60% at 85% 112%,#ffffff2b 0 55%,#0000 57%);box-shadow:inset 0 1px 0 #ffffff55}',
  '.front-key[data-feel=Jelly] [role=button]::after{border-radius:35px;background:radial-gradient(44% 24% at 50% 18%,#ffffff66,#ffffff10 92%,#0000);box-shadow:inset 0 -10px 18px #ffffff26,inset 0 0 0 1px #ffffff30}',
  '.front-key[data-feel=Magnet] [role=button]::after{border-radius:14px;background:repeating-radial-gradient(circle at 86% 50%,#0000 0 9px,#ffffff30 10px 11px);-webkit-mask:linear-gradient(90deg,#0000 45%,#000);mask:linear-gradient(90deg,#0000 45%,#000)}',
  '.front-key[data-feel=Key] [role=button]::after{inset:5px 8px 9px;border-radius:9px;background:linear-gradient(#ffffff1f,#0000);box-shadow:inset 0 1px 0 #ffffff4d,0 2px 3px #0008}',
  '.front-key[data-feel=Ink] [role=button]::after{border-radius:6px;background:radial-gradient(circle at 84% 42%,#ffffff45 0 13px,#0000 14px),radial-gradient(circle at 90% 68%,#ffffff38 0 6px,#0000 7px),radial-gradient(circle at 77% 72%,#ffffff2b 0 3px,#0000 4px),radial-gradient(circle at 93% 28%,#ffffff2b 0 3px,#0000 4px)}',
].join('')

export function FeelKeyRules() {
  return <style>{materials}</style>
}
