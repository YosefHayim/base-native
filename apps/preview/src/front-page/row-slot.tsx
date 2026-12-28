import {
  Activity,
  type ActivityProps,
  type CSSProperties,
  memo,
  useState,
} from 'react'
import { sharedHeadingLevel } from 'touchmade/text'
import type { ThemeMode } from 'touchmade/theme-toggle'

import { BuiltPicture, useLatePart } from '@/docs/late-part'
import { SharedShowcaseId } from '@/docs/showcase-sheet'

import { loadedRowParts } from './loaded-row-parts'
import type { RowPart, RowSide } from './row-part'
import type { RowPartName } from './row-part-loaders'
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
  // It stands in the window when the page opens.
  isShownFirst: boolean
}

interface RowSlotProps extends PlacedPart {
  chosen: ChosenPart
  // The keyboard enters a row at one part and walks on with the arrows.
  isReachable: boolean
}

interface RowSlotAgainProps extends Omit<PlacedPart, 'isShownFirst'> {
  chosen: ChosenPart
  round: number
}

interface PartCarrierProps extends PlacedPart {
  showcaseId: string
}

interface LivePartProps extends Pick<PlacedPart, 'isAwake' | 'isShownFirst'> {
  name: RowPartName
  height: number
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
const LivePart = memo(function LivePart({
  name,
  height,
  showcaseId,
  isAwake,
  isShownFirst,
}: LivePartProps) {
  const { Part, showPart } = useLatePart({
    parts: loadedRowParts,
    name,
    isShownFirst,
    isLeftOut: false,
  })

  if (Part == null) {
    return (
      <BuiltPicture
        key="picture"
        isNear={isAwake}
        name={name}
        parts={loadedRowParts}
        style={{ minHeight: height }}
        onArrival={showPart}
      />
    )
  }

  return (
    <sharedHeadingLevel.Provider value={3}>
      <SharedShowcaseId.Provider value={showcaseId}>
        <div key="part">
          <Part />
        </div>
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
  isShownFirst,
}: RowSlotProps) {
  const slotId = writeSlotId(chosen)
  let tabIndex = -1

  if (isReachable) {
    tabIndex = 0
  }

  return (
    // The row hears the keys and presses for all of its parts.
    // biome-ignore lint/a11y/useSemanticElements: no buttons inside a <button>
    <div
      aria-label={words.scene.open.replace('{name}', part.name)}
      data-part={chosen.partIndex}
      data-side={chosen.side}
      data-slot=""
      id={slotId}
      role="button"
      style={writePartSize(part)}
      tabIndex={tabIndex}
    >
      <PartCarrier
        isAwake={isAwake}
        isShownFirst={isShownFirst}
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
}: RowSlotAgainProps) {
  return (
    // The keyboard and screen readers have the first one.
    <div
      aria-hidden
      data-part={chosen.partIndex}
      data-side={chosen.side}
      data-slot=""
      style={writePartSize(part)}
    >
      <PartCarrier
        isAwake={isAwake}
        isShownFirst={false}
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
  isShownFirst,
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
            <LivePart
              height={part.height}
              isAwake={isAwake}
              isShownFirst={isShownFirst}
              name={part.name}
              showcaseId={showcaseId}
            />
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
