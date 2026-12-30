import { type PointerEvent, useState } from 'react'
import type { IconName } from 'touchmade/icon'
import { Slider } from 'touchmade/slider'
import { Switch } from 'touchmade/switch'
import { TextField } from 'touchmade/text-field'
import { TurningMedal } from 'touchmade/turning-medal'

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

export function CoinWorkshop() {
  const [choices, setChoices] = useState(firstCoinChoices)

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

  const icon = coin.icons.find(function isChosen({ name }) {
    return name == choices.icon
  })

  return (
    <section className="rows-section" id="next-coin">
      <h2>{coin.title}</h2>
      <p className="next-line">{coin.line}</p>

      <div id="next-coin-board">
        <div
          data-rows-design=""
          data-theme-scope="dark"
          id="next-coin-stage"
          onPointerMove={followPointer}
        >
          <div
            id="next-coin-light"
            style={{ color: choices.metal ?? 'var(--tm-primary)' }}
          />
          <div id="next-coin-tilt">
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
            />
          </div>
          <p>{coin.hint}</p>
        </div>

        <figure data-rows-design="" data-theme-scope="dark" id="next-coin-code">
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

        <div id="next-coin-controls">
          <fieldset>
            <legend>{coin.metalLabel}</legend>
            <div className="next-swatches">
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
            <div className="next-chips">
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
            <div className="next-switch-row">
              <span>{coin.back}</span>
              <Switch
                checked={choices.side == 'back'}
                label={coin.back}
                onCheckedChange={handleBack}
              />
            </div>
            <div className="next-switch-row">
              <span>{coin.locked}</span>
              <Switch
                checked={choices.isLocked}
                label={coin.locked}
                onCheckedChange={handleLock}
              />
            </div>
          </fieldset>

          <button id="next-coin-reset" onClick={handleReset} type="button">
            {coin.reset}
          </button>
        </div>
      </div>
    </section>
  )
}
