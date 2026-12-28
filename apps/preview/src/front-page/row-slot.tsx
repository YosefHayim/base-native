import {
  Activity,
  type ActivityProps,
  type CSSProperties,
  type MouseEvent,
  memo,
  useState,
} from 'react'
import { sharedHeadingLevel } from 'touchmade/text'
import type { ThemeMode } from 'touchmade/theme-toggle'

import { SharedShowcaseId } from '@/docs/showcase-sheet'

import { happenedInside } from './happened-inside'
import type { RowPart, RowSide } from './row-part'
import words from './words.json'

export interface ChosenPart {
  side: RowSide
  partIndex: number
}

interface PlacedPart {
  part: RowPart
  themeMode: ThemeMode
  // Only a part near the window is alive. The others keep their place and
  // everything that somebody did with them.
  isAwake: boolean
}

interface RowSlotProps extends PlacedPart {
  chosen: ChosenPart
  // The keyboard enters a row at one part and walks on with the arrows.
  isReachable: boolean
  onOpen: (partIndex: number) => void
}

interface RowSlotAgainProps extends PlacedPart {
  chosen: ChosenPart
  round: number
  onOpen: (partIndex: number) => void
}

interface PartCarrierProps extends PlacedPart {
  showcaseId: string
}

interface LivePartProps extends Pick<RowPart, 'Part'> {
  showcaseId: string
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

export const SHOWCASE_ID_START = 'rows-showcase-'

function writePartSize({ width, height, scale = 1 }: RowPart): PartSize {
  return {
    '--part-width': width,
    '--part-height': height,
    '--part-scale': scale,
  }
}

// Drawn again only by itself, never because something around it changed. The
// title of a screen stands below the headings of the page.
const LivePart = memo(function LivePart({ Part, showcaseId }: LivePartProps) {
  return (
    <sharedHeadingLevel.Provider value={3}>
      <SharedShowcaseId.Provider value={showcaseId}>
        <Part />
      </SharedShowcaseId.Provider>
    </sharedHeadingLevel.Provider>
  )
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
  const slotId = writeSlotId(chosen)
  let tabIndex = -1

  if (isReachable) {
    tabIndex = 0
  }

  // A press on the part while it stands in the middle isn't one on its place.
  function openPart(event: MouseEvent<HTMLElement>) {
    if (happenedInside(event)) {
      onOpen(chosen.partIndex)
    }
  }

  return (
    // The keys are heard by the row, which also moves between its parts.
    // biome-ignore lint/a11y/useKeyWithClickEvents: see above
    // biome-ignore lint/a11y/useSemanticElements: no buttons inside a <button>
    <div
      aria-label={words.scene.open.replace('{name}', part.name)}
      data-side={chosen.side}
      data-slot=""
      id={slotId}
      role="button"
      style={writePartSize(part)}
      tabIndex={tabIndex}
      onClick={openPart}
    >
      <PartCarrier
        isAwake={isAwake}
        part={part}
        showcaseId={`${SHOWCASE_ID_START}${slotId}`}
        themeMode={themeMode}
      />
    </div>
  )
}

// The same part once more, in a window that is wider than the whole row. It is
// only there to be seen, and a press on it opens the first one.
export function RowSlotAgain({
  chosen,
  part,
  themeMode,
  isAwake,
  round,
  onOpen,
}: RowSlotAgainProps) {
  function openPart() {
    onOpen(chosen.partIndex)
  }

  return (
    // The keyboard and screen readers have the first one.
    <div
      aria-hidden
      data-side={chosen.side}
      data-slot=""
      style={writePartSize(part)}
      onClick={openPart}
    >
      <PartCarrier
        isAwake={isAwake}
        part={part}
        showcaseId={`${SHOWCASE_ID_START}${writeSlotId(chosen)}-${round}`}
        themeMode={themeMode}
      />
    </div>
  )
}

function PartCarrier({
  part,
  themeMode,
  isAwake,
  showcaseId,
}: PartCarrierProps) {
  const [wasAwake, setWasAwake] = useState(isAwake)

  if (isAwake && wasAwake == false) {
    setWasAwake(true)
  }

  return (
    <div
      data-carrier=""
      data-rows-design=""
      data-theme-scope={themeMode}
      inert
      style={writePartSize(part)}
    >
      {wasAwake && (
        <Activity mode={pickActivityMode(isAwake)}>
          <div data-body="" data-look={part.look}>
            <LivePart Part={part.Part} showcaseId={showcaseId} />
          </div>
        </Activity>
      )}
    </div>
  )
}

function pickActivityMode(isAwake: boolean): ActivityProps['mode'] {
  if (isAwake) {
    return 'visible'
  }

  return 'hidden'
}
