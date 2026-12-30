import type { ChangeEvent, KeyboardEvent, MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { Button } from 'touchmade/button'
import { Icon, type IconName } from 'touchmade/icon'

import words from '@/copy/pricing.json'
import { glideToSection } from '@/docs/component-page/section-glide'
import { isOnSale } from '@/sale/checkout-link'
import saleWords from '@/sale/words.json'

import { AppIcon } from './booking-app/app-icon'
import { type Business, LONGEST_NAME } from './business'
import { findWay } from './row/places'

interface NameBarProps {
  business: Business
  typedName: string
  isNarrow: boolean
  onRename: (name: string) => void
  onColorChange: (colorId: string) => void
  // The row waits while the color runs over it.
  onSpreadStart: () => void
  onSpreadEnd: () => void
  isRowStopped: boolean
  onRowToggle: () => void
}

interface RowButton {
  label: string
  icon: IconName
}

const SPREAD_MILLISECONDS = 760
const TAKING_COLOR = 'data-taking-color'
const LESS_MOTION = '(prefers-reduced-motion: reduce)'

export const PRICE_ID = 'pricing-price'

// What the button in the bar leads to: the buy key, or the field for an email.
let ASK_TARGET = 'input'

if (isOnSale) {
  ASK_TARGET = '.buy-key'
}

export function NameBar({
  business,
  typedName,
  isNarrow,
  onRename,
  onColorChange,
  onSpreadStart,
  onSpreadEnd,
  isRowStopped,
  onRowToggle,
}: NameBarProps) {
  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    onRename(event.target.value.slice(0, LONGEST_NAME))
  }

  function handleAsk() {
    glideToSection(PRICE_ID, function focusOnEmail() {
      document
        .querySelector<HTMLElement>(`#${PRICE_ID} ${ASK_TARGET}`)
        ?.focus({ preventScroll: true })
    })
  }

  // The new color grows out of the pressed dot, over every phone at once.
  async function handleColorPress(event: MouseEvent, colorId: string) {
    const page = document.documentElement
    const isSpreading = page.hasAttribute(TAKING_COLOR)
    const isCalm = window.matchMedia(LESS_MOTION).matches
    const canSpread = 'startViewTransition' in document

    if (isCalm || isSpreading || canSpread == false) {
      onColorChange(colorId)

      return
    }

    const dot = event.currentTarget.getBoundingClientRect()
    const centerX = dot.left + dot.width / 2
    const centerY = dot.top + dot.height / 2

    const farthestCorner = Math.hypot(
      Math.max(centerX, window.innerWidth - centerX),
      Math.max(centerY, window.innerHeight - centerY),
    )

    onSpreadStart()
    page.setAttribute(TAKING_COLOR, '')

    const transition = document.startViewTransition(function takeColor() {
      flushSync(function changeEveryScreen() {
        onColorChange(colorId)
      })
    })

    await transition.ready

    page.animate(
      {
        clipPath: [
          `circle(0px at ${centerX}px ${centerY}px)`,
          `circle(${farthestCorner}px at ${centerX}px ${centerY}px)`,
        ],
      },
      {
        duration: SPREAD_MILLISECONDS,
        easing: 'cubic-bezier(.45,0,.15,1)',
        pseudoElement: '::view-transition-new(root)',
      },
    )

    await transition.finished

    page.removeAttribute(TAKING_COLOR)
    onSpreadEnd()
  }

  function handleColorKey(event: KeyboardEvent) {
    const way = findColorWay(event)

    if (way == null) {
      return
    }

    event.preventDefault()

    const chosenPlace = words.colors.findIndex(function isChosen({ id }) {
      return id == business.colorId
    })

    // After the last color comes the first one again.
    const nextPlace = (chosenPlace + way) % words.colors.length
    const nextColor = words.colors.at(nextPlace)

    if (nextColor == null) {
      return
    }

    onColorChange(nextColor.id)
    document.getElementById(writeColorId(nextColor.id))?.focus()
  }

  let rowButton: RowButton = { label: words.stopRow, icon: 'pause' }

  if (isRowStopped) {
    rowButton = { label: words.moveRow, icon: 'play' }
  }

  let askLabel = words.tellMe

  if (isNarrow) {
    askLabel = words.tellMeShort
  }

  if (isOnSale) {
    askLabel = saleWords.button
  }

  if (isOnSale && isNarrow) {
    askLabel = saleWords.shortButton
  }

  return (
    <div id="pricing-bar">
      <div id="pricing-own-name">
        <AppIcon color={business.color} name={business.name} side={36} />
        <input
          aria-label={words.nameLabel}
          autoComplete="off"
          maxLength={LONGEST_NAME}
          placeholder={words.nameHint}
          spellCheck={false}
          value={typedName}
          onChange={handleNameChange}
        />
      </div>

      <div aria-label={words.colorsLabel} id="pricing-colors" role="radiogroup">
        {words.colors.map(function showColor({ id, name, hex }) {
          return (
            // biome-ignore lint/a11y/useSemanticElements: a real radio input can't be drawn as a dot with a ring in one element.
            <button
              key={id}
              aria-checked={id == business.colorId}
              aria-label={name}
              className="pricing-color"
              role="radio"
              id={writeColorId(id)}
              style={{ ['--color' as string]: hex }}
              tabIndex={pickTabIndex(id == business.colorId)}
              type="button"
              onKeyDown={handleColorKey}
              onClick={function chooseColor(event) {
                void handleColorPress(event, id)
              }}
            />
          )
        })}
      </div>

      <button
        aria-label={rowButton.label}
        id="pricing-stop-row"
        type="button"
        onClick={onRowToggle}
      >
        <Icon height={20} name={rowButton.icon} width={20} />
      </button>

      <Button entrance="none" label={askLabel} onPress={handleAsk} />
    </div>
  )
}

function writeColorId(colorId: string) {
  return `pricing-color-${colorId}`
}

// The Tab key stops once at the colors, and the arrow keys choose among them.
function pickTabIndex(isChosen: boolean) {
  if (isChosen) {
    return 0
  }

  return -1
}

function findColorWay({ key, currentTarget }: KeyboardEvent) {
  if (key == 'ArrowDown') {
    return 1
  }

  if (key == 'ArrowUp') {
    return -1
  }

  if (getComputedStyle(currentTarget).direction == 'rtl') {
    return findWay(key, -1)
  }

  return findWay(key, 1)
}
