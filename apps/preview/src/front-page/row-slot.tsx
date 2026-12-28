import {
  Activity,
  type ActivityProps,
  type CSSProperties,
  memo,
  useState,
} from 'react'
import type { ThemeMode } from 'touchmade/theme-toggle'

import type { RowPart, RowSide } from './row-part'
import words from './words.json'

export interface ChosenPart {
  side: RowSide
  partIndex: number
}

interface RowSlotProps {
  chosen: ChosenPart
  part: RowPart
  themeMode: ThemeMode
  // The keyboard enters a row at one part and walks on with the arrows.
  isReachable: boolean
  // Only a part near the window is alive. The others keep their place and
  // everything that somebody did with them.
  isAwake: boolean
  onOpen: (partIndex: number) => void
}

// The styles of the page read these names.
interface PartSize extends CSSProperties {
  '--part-width': number
  '--part-height': number
  '--part-scale': number
}

export function writeSlotId({ side, partIndex }: ChosenPart): string {
  return `rows-${side}-${partIndex}`
}

// Drawn again only by itself, never because something around it changed.
const LivePart = memo(function LivePart({ Part }: Pick<RowPart, 'Part'>) {
  return <Part />
})

// One part in its place. In a row it can only be pressed as a whole.
export function RowSlot({
  chosen,
  part,
  themeMode,
  isReachable,
  isAwake,
  onOpen,
}: RowSlotProps) {
  const [wasAwake, setWasAwake] = useState(isAwake)
  const { name, look, width, height, scale = 1, Part } = part
  const partSize: PartSize = {
    '--part-width': width,
    '--part-height': height,
    '--part-scale': scale,
  }
  let tabIndex = -1

  if (isAwake && wasAwake == false) {
    setWasAwake(true)
  }

  if (isReachable) {
    tabIndex = 0
  }

  function openPart() {
    onOpen(chosen.partIndex)
  }

  return (
    // The keys are heard by the row, which also moves between its parts.
    // biome-ignore lint/a11y/useKeyWithClickEvents: see above
    // biome-ignore lint/a11y/useSemanticElements: no buttons inside a <button>
    <div
      aria-label={words.scene.open.replace('{name}', name)}
      data-side={chosen.side}
      data-slot=""
      id={writeSlotId(chosen)}
      role="button"
      style={partSize}
      tabIndex={tabIndex}
      onClick={openPart}
    >
      <div
        data-carrier=""
        data-rows-design=""
        data-theme-scope={themeMode}
        inert
        style={partSize}
      >
        {wasAwake && (
          <Activity mode={pickActivityMode(isAwake)}>
            <div data-body="" data-look={look}>
              <LivePart Part={Part} />
            </div>
          </Activity>
        )}
      </div>
    </div>
  )
}

function pickActivityMode(isAwake: boolean): ActivityProps['mode'] {
  if (isAwake) {
    return 'visible'
  }

  return 'hidden'
}
