import type { ChangeEvent, MouseEvent } from 'react'
import type { Corners } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import type { ThemeMode } from 'touchmade/theme-toggle'

import { storeThemeMode } from '@/docs/theme/theme-document'
import { usePageTheme } from '@/docs/theme/use-page-theme'

import { runOverPage } from './run-over-page'
import words from './words.json'

export interface DesignChoices {
  brand: string
  corners: Corners
}

interface DesignControlProps {
  choices: DesignChoices
  onChoicesChange: (choices: DesignChoices) => void
  // Called right before the new design runs over the page.
  onBeforeChange: () => void
}

const cornerChoices: readonly { corners: Corners; name: string }[] = [
  { corners: 'square', name: words.design.corners[0]?.name ?? '' },
  { corners: 'soft', name: words.design.corners[1]?.name ?? '' },
  { corners: 'round', name: words.design.corners[2]?.name ?? '' },
]

const CONTROL_ID = 'rows-control'

// Lies on the edge between the light and the dark row and restyles both.
export function DesignControl({
  choices,
  onChoicesChange,
  onBeforeChange,
}: DesignControlProps) {
  const pageTheme = usePageTheme()

  const isOwnColor =
    words.design.colors.some(function isChosen({ color }) {
      return color == choices.brand
    }) == false

  function handleOwnColor(event: ChangeEvent<HTMLInputElement>) {
    onChoicesChange({ ...choices, brand: event.target.value })
  }

  function changeLight() {
    const edge = document
      .getElementById(CONTROL_ID)
      ?.parentElement?.getBoundingClientRect()

    onBeforeChange()
    runOverPage({
      kind: 'light',
      x: 0,
      y: edge?.top ?? 0,
      apply: function storeOtherTheme() {
        storeThemeMode(pickOtherTheme(pageTheme))
      },
    })
  }

  function chooseColor(event: MouseEvent<HTMLElement>, color: string) {
    const dot = event.currentTarget.getBoundingClientRect()

    onBeforeChange()
    runOverPage({
      kind: 'color',
      x: dot.left + dot.width / 2,
      y: dot.top + dot.height / 2,
      apply: function wearColor() {
        onChoicesChange({ ...choices, brand: color })
      },
    })
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for forms
    <div aria-label={words.design.group} id={CONTROL_ID} role="group">
      <p id="rows-hint">{words.design.hint}</p>

      <div className="rows-choices">
        {words.design.colors.map(function showColor({ name, color }) {
          return (
            <button
              key={color}
              aria-label={name}
              aria-pressed={color == choices.brand}
              className="rows-color"
              style={{ color }}
              title={name}
              type="button"
              onClick={function wearThisColor(event) {
                chooseColor(event, color)
              }}
            >
              <i />
            </button>
          )
        })}

        <label
          className="rows-color rows-own-color"
          data-chosen={isOwnColor}
          style={{ color: choices.brand }}
          title={words.design.ownColor}
        >
          <i />
          <input
            aria-label={words.design.ownColor}
            type="color"
            value={choices.brand}
            onChange={handleOwnColor}
          />
        </label>
      </div>

      <div className="rows-choices">
        {cornerChoices.map(function showCorners({ corners, name }) {
          return (
            <button
              key={corners}
              aria-label={name}
              aria-pressed={corners == choices.corners}
              className="rows-corners"
              data-corners={corners}
              title={name}
              type="button"
              onClick={function wearCorners() {
                onChoicesChange({ ...choices, corners })
              }}
            >
              <i />
            </button>
          )
        })}
      </div>

      <button
        aria-label={writeLightLabel(pageTheme)}
        className="rows-light"
        title={writeLightLabel(pageTheme)}
        type="button"
        onClick={changeLight}
      >
        {pageTheme == 'light' && <Icon height={19} name="moon" width={19} />}
        {pageTheme == 'dark' && <Icon height={19} name="sun" width={19} />}
      </button>
    </div>
  )
}

function pickOtherTheme(themeMode: ThemeMode): ThemeMode {
  if (themeMode == 'light') {
    return 'dark'
  }

  return 'light'
}

function writeLightLabel(themeMode: ThemeMode): string {
  if (themeMode == 'light') {
    return words.design.toDark
  }

  return words.design.toLight
}
