import {
  type ComponentRef,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { View } from 'react-native'
import type { IconName } from 'touchmade/icon'
import { Slider } from 'touchmade/slider'
import { Switch } from 'touchmade/switch'
import { TextField } from 'touchmade/text-field'
import { TurningMedal } from 'touchmade/turning-medal'

import { useIsNear } from '@/docs/card-pictures/use-is-near'
import { readCodePieces } from '@/docs/component-page/code-pieces'
import { CopyCommand } from '@/home/copy-command'

import {
  type CoinChoices,
  firstCoinChoices,
  writeCoinSource,
} from './coin-source'
import words from './words.json'

const { coin } = words

const SMALLEST_COIN = 140
const LARGEST_COIN = 250
const LONGEST_ENGRAVING = 10
const TILT_DEGREES = 28
// How long the back stays in front, so a visitor sees what they changed.
const SHOWS_BACK_MILLISECONDS = 4000

export function CoinWorkshop() {
  const [choices, setChoices] = useState(firstCoinChoices)
  const stagePlace = useRef<ComponentRef<typeof View>>(null)
  const isInView = useIsNear(stagePlace, '0px')

  function change(changedChoices: Partial<CoinChoices>) {
    setChoices(function keepTheRest(knownChoices) {
      return { ...knownChoices, ...changedChoices }
    })
  }

  function handleSize([size]: readonly number[]) {
    if (size != null) {
      change({ size })
    }
  }

  function handleEngraving(record: string) {
    change({ record: record.slice(0, LONGEST_ENGRAVING), side: 'back' })
  }

  function handleBack(isBack: boolean) {
    if (isBack) {
      change({ side: 'back' })
      return
    }

    change({ side: 'front' })
  }

  function handleLock(isLocked: boolean) {
    change({ isLocked })
  }

  function handleReset() {
    setChoices(firstCoinChoices)
  }

  // The light and the tilt follow the pointer. It is written straight into the
  // style, so nothing is drawn again while the pointer moves.
  function followPointer(event: PointerEvent<HTMLDivElement>) {
    const stage = event.currentTarget
    const box = stage.getBoundingClientRect()
    const across = (event.clientX - box.left) / box.width
    const down = (event.clientY - box.top) / box.height

    stage.style.setProperty('--light-x', `${across * 100}%`)
    stage.style.setProperty('--light-y', `${down * 100}%`)

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    stage.style.setProperty('--turn', `${(across - 0.5) * TILT_DEGREES}deg`)
    stage.style.setProperty('--lean', `${(0.5 - down) * TILT_DEGREES}deg`)
  }

  function handleSpins(spins: boolean) {
    change({ spins })
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: each new letter of the engraving starts the wait again
  useEffect(
    function turnToTheFrontAgain() {
      if (choices.side != 'back' || choices.spins == false) {
        return
      }

      const wait = setTimeout(function showFront() {
        setChoices(function keepTheRest(knownChoices) {
          return { ...knownChoices, side: 'front' }
        })
      }, SHOWS_BACK_MILLISECONDS)

      return function forgetWait() {
        clearTimeout(wait)
      }
    },
    [choices.side, choices.spins, choices.record],
  )

  const icon = coin.icons.find(function isChosen({ name }) {
    return name == choices.icon
  })
  const spinsNow =
    choices.spins &&
    choices.side == 'front' &&
    choices.isLocked == false &&
    isInView

  return (
    <section className="front-section" id="front-coin">
      <h2>{coin.title}</h2>
      <p className="front-line">{coin.line}</p>

      <div id="front-coin-board">
        <div
          data-page-design=""
          data-theme-scope="dark"
          id="front-coin-stage"
          onPointerMove={followPointer}
        >
          <div
            id="front-coin-light"
            style={{ color: choices.metal ?? 'var(--tm-primary)' }}
          />
          <View id="front-coin-tilt" ref={stagePlace}>
            <TurningMedal
              date={coin.date}
              disabled={choices.isLocked}
              icon={(icon?.name ?? 'star') as IconName}
              label={coin.label}
              {...(choices.metal != null && { metal: choices.metal })}
              onSideChange={function keepSide(side) {
                change({ side })
              }}
              record={choices.record ?? coin.record}
              side={choices.side}
              size={choices.size}
              spins={spinsNow}
            />
          </View>
          <p>{coin.hint}</p>
        </div>

        <figure
          data-page-design=""
          data-theme-scope="dark"
          id="front-coin-code"
        >
          <figcaption dir="ltr">{coin.file}</figcaption>
          <pre>
            {writeCoinSource(choices).map(function showLine(line) {
              return (
                <div data-changed={line.isChanged} key={line.place}>
                  <i aria-hidden="true">{line.place}</i>
                  <code key={line.text}>
                    {readCodePieces(line.text).map(function showPiece(piece) {
                      return (
                        <span data-tone={piece.tone} key={piece.start}>
                          {piece.letters}
                        </span>
                      )
                    })}
                  </code>
                </div>
              )
            })}
          </pre>
          <CopyCommand command={coin.command} />
        </figure>

        <div id="front-coin-controls">
          <fieldset>
            <legend>{coin.metalLabel}</legend>
            <div className="front-swatches">
              {coin.metals.map(function showMetal({ name, color }) {
                return (
                  <button
                    aria-label={name}
                    aria-pressed={color == choices.metal}
                    key={name}
                    onClick={function wearMetal() {
                      change({ metal: color })
                    }}
                    style={{ color: color ?? 'var(--tm-primary)' }}
                    title={name}
                    type="button"
                  />
                )
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend>{coin.iconLabel}</legend>
            <div className="front-chips">
              {coin.icons.map(function showIcon({ name, title }) {
                return (
                  <button
                    aria-pressed={name == (choices.icon ?? 'star')}
                    key={name}
                    onClick={function engraveIcon() {
                      change({ icon: name, side: 'front' })
                    }}
                    type="button"
                  >
                    {title}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend>
              {coin.sizeLabel}
              <b>{choices.size}</b>
            </legend>
            <Slider
              entrance="none"
              label={coin.sizeLabel}
              max={LARGEST_COIN}
              min={SMALLEST_COIN}
              onValueChange={handleSize}
              step={2}
              value={[choices.size]}
            />
          </fieldset>

          <fieldset>
            <legend>{coin.recordLabel}</legend>
            <TextField
              aria-label={coin.recordLabel}
              onChangeText={handleEngraving}
              placeholder={coin.record}
              value={choices.record ?? coin.record}
            />
          </fieldset>

          <fieldset>
            <legend>{coin.stateLabel}</legend>
            <div className="front-switch-row">
              <span>{coin.back}</span>
              <Switch
                checked={choices.side == 'back'}
                label={coin.back}
                onCheckedChange={handleBack}
              />
            </div>
            <div className="front-switch-row">
              <span>{coin.spins}</span>
              <Switch
                checked={choices.spins}
                label={coin.spins}
                onCheckedChange={handleSpins}
              />
            </div>
            <div className="front-switch-row">
              <span>{coin.locked}</span>
              <Switch
                checked={choices.isLocked}
                label={coin.locked}
                onCheckedChange={handleLock}
              />
            </div>
          </fieldset>

          <button id="front-coin-reset" onClick={handleReset} type="button">
            {coin.reset}
          </button>
        </div>
      </div>
    </section>
  )
}
