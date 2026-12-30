import { useEffect, useReducer, useState, useSyncExternalStore } from 'react'
import { Icon } from 'touchmade/icon'

import words from '@/copy/pricing.json'
import { useWasBuiltAhead } from '@/docs/component-page/stage/use-was-built-ahead'
import { useLatePartsTogether } from '@/docs/window/late-part'
import { writeFacts } from '@/legal/facts'
import { loadedScreens } from '@/pricing/booking-app/loaded-screens'
import type { AppScreenId } from '@/pricing/booking-app/screen-loaders'
import { screenCount } from '@/pricing/booking-app/screens'
import { firstStory, goOnWithStory } from '@/pricing/booking-app/story'
import { NameBar } from '@/pricing/name-bar'
import type { useOwnBusiness } from '@/pricing/use-own-business'

import { PhonePlace } from './phone-place'
import { findLapPlace, readRowPlace } from './places'
import { NEXT_SCREEN_ID, useRow } from './use-row'

interface StageProps {
  own: ReturnType<typeof useOwnBusiness>
}

const NARROW_WINDOW = '(width < 760px)'

function followWindow(onChange: () => void) {
  const narrowWindow = window.matchMedia(NARROW_WINDOW)

  narrowWindow.addEventListener('change', onChange)

  return function stopFollowing() {
    narrowWindow.removeEventListener('change', onChange)
  }
}

function readIsNarrow() {
  return window.matchMedia(NARROW_WINDOW).matches
}

function assumeWide() {
  return false
}

function listScreenIds(places: readonly number[]) {
  const ids: AppScreenId[] = []

  for (const place of places) {
    const rowPlace = readRowPlace(place)

    if (rowPlace.kind == 'screen') {
      ids.push(rowPlace.screen.id)
    }
  }

  return ids
}

// A screen that was lost is asked for again.
function loadScreens(places: readonly number[]) {
  loadedScreens.forgetLost()

  for (const id of listScreenIds(places)) {
    loadedScreens.loadAhead(id)
  }
}

export function Stage({ own }: StageProps) {
  const {
    rowElement,
    trackElement,
    rowEvents,
    handleStageClick,
    shownPlaces,
    openPlace,
    keyboardPlace,
    walk,
    close,
    pause,
    goOn,
    isStopped,
    toggleRow,
  } = useRow()

  const [story, goOnWith] = useReducer(goOnWithStory, firstStory)
  const isNarrow = useSyncExternalStore(followWindow, readIsNarrow, assumeWide)

  const wasBuiltAhead = useWasBuiltAhead()
  const [firstPlaces] = useState(shownPlaces)
  const firstPlace = shownPlaces.at(0) ?? 0
  const lastPlace = shownPlaces.at(-1) ?? 0

  useLatePartsTogether({
    parts: loadedScreens,
    names: listScreenIds(firstPlaces),
  })

  // The next phone on each side comes into the row soon.
  useEffect(
    function loadNeighbors() {
      loadScreens([firstPlace - 1, lastPlace + 1])
    },
    [firstPlace, lastPlace],
  )

  useEffect(
    function askAgainForPressedPhone() {
      if (openPlace != null) {
        loadScreens([openPlace])
      }
    },
    [openPlace],
  )

  const count = String(screenCount)
  const isOpen = openPlace != null

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape and the walk bar do the same with keys.
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the walk bar do the same with keys.
    <div data-open={isOpen} id="pricing-stage" onClick={handleStageClick}>
      <header id="pricing-claim">
        <h1 dir="auto">{words.claim.replace('{count}', count)}</h1>
        <p dir="auto">
          <span>{words.claimLine.replace('{count}', count)}</span>
          <strong>{writeFacts(words.claimPrice)}</strong>
        </p>
      </header>

      <div
        ref={rowElement}
        aria-label={words.rowLabel.replace('{count}', count)}
        data-open={isOpen}
        id="pricing-row"
        role="application"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys move the row from here.
        tabIndex={0}
        {...rowEvents}
      >
        <div ref={trackElement} id="pricing-track">
          {shownPlaces.map(function showPlace(place) {
            return (
              <PhonePlace
                key={findLapPlace(place)}
                beside={pickSide(place, openPlace)}
                business={own.business}
                story={story}
                onStep={goOnWith}
                isCurrent={place == keyboardPlace && isOpen == false}
                isOpen={place == openPlace}
                isShownFirst={
                  wasBuiltAhead == false && firstPlaces.includes(place)
                }
                place={place}
                onWalk={walk}
              />
            )
          })}
        </div>
      </div>

      <NameBar
        business={own.business}
        isNarrow={isNarrow}
        isRowStopped={isStopped}
        typedName={own.typedName}
        onColorChange={own.chooseColor}
        onRename={own.rename}
        onRowToggle={toggleRow}
        onSpreadEnd={function letRowGoOn() {
          goOn('color')
        }}
        onSpreadStart={function holdRow() {
          pause('color')
        }}
      />

      <WalkBar place={openPlace} onClose={close} onWalk={walk} />

      <p aria-live="polite" style={hiddenLook}>
        {writeScreenName(openPlace ?? keyboardPlace)}
      </p>
    </div>
  )
}

function pickSide(place: number, openPlace: number | null) {
  if (openPlace == null || place == openPlace) {
    return 'none'
  }

  if (place < openPlace) {
    return 'before'
  }

  return 'after'
}

function writeScreenName(place: number | null) {
  if (place == null) {
    return ''
  }

  const rowPlace = readRowPlace(place)

  if (rowPlace.kind == 'side') {
    return ''
  }

  return words.names[rowPlace.screen.id]
}

interface WalkBarProps {
  place: number | null
  onWalk: (way: 1 | -1) => void
  onClose: () => void
}

function WalkBar({ place, onWalk, onClose }: WalkBarProps) {
  return (
    <div id="pricing-walk">
      <button
        aria-label={words.walk.previous}
        type="button"
        onClick={function goBack() {
          onWalk(-1)
        }}
      >
        <Icon height={20} name="chevron-left" width={20} />
      </button>

      <div dir="auto" id="pricing-walk-name">
        <b>{writeScreenName(place)}</b>
        <span>{writeScreenPlace(place)}</span>
      </div>

      <button
        aria-label={words.walk.next}
        id={NEXT_SCREEN_ID}
        type="button"
        onClick={function goNext() {
          onWalk(1)
        }}
      >
        <Icon color="#ffffff" height={20} name="chevron-right" width={20} />
      </button>

      <div id="pricing-walk-line" />

      <button aria-label={words.walk.close} type="button" onClick={onClose}>
        <Icon height={20} name="close" width={20} />
      </button>
    </div>
  )
}

function writeScreenPlace(place: number | null) {
  if (place == null) {
    return ''
  }

  const rowPlace = readRowPlace(place)

  if (rowPlace.kind == 'side') {
    return ''
  }

  return words.walk.place
    .replace('{place}', String(rowPlace.number))
    .replace('{count}', String(screenCount))
}

const hiddenLook = {
  position: 'absolute',
  width: 1,
  height: 1,
  margin: 0,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
} as const
