import type { ChangeEvent, MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { Button } from 'touchmade/button'
import words from '@/copy/pricing.json'
import { glideToSection } from '@/docs/section-glide'

import { AppIcon } from './booking-app/app-icon'
import { type Business, LONGEST_NAME } from './business'

interface NameBarProps {
  business: Business
  typedName: string
  isNarrow: boolean
  onRename: (name: string) => void
  onColorChange: (colorId: string) => void
  // The row waits while the color runs over it.
  onSpreadStart: () => void
  onSpreadEnd: () => void
}

const SPREAD_MILLISECONDS = 760
const TAKING_COLOR = 'data-taking-color'
const LESS_MOTION = '(prefers-reduced-motion: reduce)'

export const PRICE_ID = 'pricing-price'

export function NameBar({
  business,
  typedName,
  isNarrow,
  onRename,
  onColorChange,
  onSpreadStart,
  onSpreadEnd,
}: NameBarProps) {
  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    onRename(event.target.value.slice(0, LONGEST_NAME))
  }

  function handleAsk() {
    glideToSection(PRICE_ID, function focusOnEmail() {
      document
        .querySelector<HTMLInputElement>(`#${PRICE_ID} input`)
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

  let askLabel = words.tellMe

  if (isNarrow) {
    askLabel = words.tellMeShort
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
              style={{ ['--color' as string]: hex }}
              type="button"
              onClick={function chooseColor(event) {
                void handleColorPress(event, id)
              }}
            />
          )
        })}
      </div>

      <Button entrance="none" label={askLabel} onPress={handleAsk} />
    </div>
  )
}
