import { type PointerEvent, useState } from 'react'
import { Button } from 'touchmade/button'
import { ConfirmSlider } from 'touchmade/confirm-slider'
import type { Corners } from 'touchmade/design'
import { Dial } from 'touchmade/dial'
import type { PressMovement } from 'touchmade/parts/press-movement'
import { Ink } from 'touchmade/press-movements/ink'
import { Jelly } from 'touchmade/press-movements/jelly'
import { Key } from 'touchmade/press-movements/key'
import { Liquid } from 'touchmade/press-movements/liquid'
import { Magnet } from 'touchmade/press-movements/magnet'
import { Switch } from 'touchmade/switch'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'
import { VoiceOrb } from 'touchmade/voice-orb'

import { PhoneStage } from '@/docs/stages/phone-stage'

import { BenchScreen, type BenchScreenName } from './bench-screen'
import words from './words.json'

const { bench } = words

const feels: readonly { name: string; movement: PressMovement }[] = [
  { name: 'Liquid', movement: Liquid },
  { name: 'Jelly', movement: Jelly },
  { name: 'Magnet', movement: Magnet },
  { name: 'Key', movement: Key },
  { name: 'Ink', movement: Ink },
]

const screens: readonly BenchScreenName[] = ['signIn', 'checkout', 'call']

// How far the phone turns towards the pointer, in degrees from side to side.
const TILT_DEGREES = 10

export interface BenchLook {
  brand: string
  corners: Corners
}

interface BenchProps {
  look: BenchLook
  onLookChange: (look: BenchLook) => void
}

// One phone, and around it real controls of the kit that change it.
export function Bench({ look, onLookChange }: BenchProps) {
  const [feelName, setFeelName] = useState('Liquid')
  const [screen, setScreen] = useState<BenchScreenName>('signIn')
  const [screenTheme, setScreenTheme] = useState<ThemeMode>('light')
  const [stageLight, setStageLight] = useState(60)
  const [isPaid, setIsPaid] = useState(false)

  const chosenFeel = feels.find(function isChosen({ name }) {
    return name == feelName
  })
  const movement = chosenFeel?.movement ?? Liquid

  // The light and the phone follow the pointer. It is written straight into the
  // style, so nothing is drawn again while the pointer moves.
  function followPointer(event: PointerEvent<HTMLDivElement>) {
    const stage = event.currentTarget
    const box = stage.getBoundingClientRect()
    const across = (event.clientX - box.left) / box.width
    const down = (event.clientY - box.top) / box.height

    stage.style.setProperty('--light-x', `${across * 100}%`)
    stage.style.setProperty('--light-y', `${down * 100}%`)

    if (event.pointerType == 'mouse') {
      stage.style.setProperty('--turn', `${(across - 0.5) * TILT_DEGREES}deg`)
      stage.style.setProperty('--lean', `${(0.5 - down) * TILT_DEGREES}deg`)
    }
  }

  function restPhone(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.setProperty('--turn', '0deg')
    event.currentTarget.style.setProperty('--lean', '0deg')
  }

  function handleCorners(corners: string) {
    if (corners == 'square' || corners == 'soft' || corners == 'round') {
      onLookChange({ ...look, corners })
    }
  }

  function handleDarkScreen(isDark: boolean) {
    if (isDark) {
      setScreenTheme('dark')

      return
    }

    setScreenTheme('light')
  }

  function handlePaid() {
    setIsPaid(true)

    setTimeout(function askAgain() {
      setIsPaid(false)
    }, 2400)
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for forms
    <div
      aria-label={bench.label}
      data-rows-design=""
      data-theme-scope="dark"
      id="next-bench"
      onPointerLeave={restPhone}
      onPointerMove={followPointer}
      role="group"
      style={{ ['--strength' as string]: `${stageLight}%` }}
    >
      <div className="next-side" id="next-feel">
        <div className="next-group" id="next-screens">
          <p>{bench.screens}</p>

          <ToggleGroup
            label={bench.screens}
            onValueChange={function chooseScreen(chosen) {
              const chosenScreen = screens.find(function isName(name) {
                return name == chosen
              })

              if (chosenScreen != null) {
                setScreen(chosenScreen)
              }
            }}
            type="single"
            value={screen}
            variant="outline"
          >
            {screens.map(function showScreenChoice(name) {
              return (
                <ToggleGroupItem key={name} label={bench[name]} value={name}>
                  {bench[name]}
                </ToggleGroupItem>
              )
            })}
          </ToggleGroup>
        </div>

        <p>{bench.feel}</p>

        <div className="next-feels">
          {feels.map(function showFeel(feel) {
            let variant: 'primary' | 'secondary' = 'secondary'

            if (feel.name == feelName) {
              variant = 'primary'
            }

            return (
              <Button
                key={feel.name}
                label={feel.name}
                movement={feel.movement}
                onPress={function chooseFeel() {
                  setFeelName(feel.name)
                }}
                size="lg"
                variant={variant}
              />
            )
          })}
        </div>

        <ConfirmSlider
          confirmed={isPaid}
          confirmedLabel={bench.paid}
          label={bench.pay}
          onConfirm={handlePaid}
        />
      </div>

      <div id="next-middle">
        <div data-rows-design="" data-theme-scope={screenTheme} id="next-phone">
          <PhoneStage device="iphone" width={236}>
            <BenchScreen movement={movement} screen={screen} />
          </PhoneStage>
        </div>
      </div>

      <div className="next-side" id="next-look">
        <div className="next-group" id="next-color">
          <p>{bench.color}</p>

          <div className="next-colors">
            {words.colors.map(function showColor({ name, color }) {
              return (
                <button
                  aria-label={name}
                  aria-pressed={color == look.brand}
                  key={color}
                  onClick={function wearColor() {
                    onLookChange({ ...look, brand: color })
                  }}
                  style={{ color }}
                  title={name}
                  type="button"
                />
              )
            })}
          </div>
        </div>

        <p>{bench.corners}</p>

        <ToggleGroup
          label={bench.corners}
          onValueChange={handleCorners}
          type="single"
          value={look.corners}
          variant="outline"
        >
          {words.corners.map(function showCorners({ name, value }) {
            return (
              <ToggleGroupItem key={value} label={name} value={value}>
                {name}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>

        <div className="next-switch">
          <p>{bench.darkScreen}</p>
          <Switch
            checked={screenTheme == 'dark'}
            label={bench.darkScreen}
            onCheckedChange={handleDarkScreen}
          />
        </div>

        <div className="next-pair">
          <Dial
            label={bench.light}
            onValueChange={setStageLight}
            size="sm"
            unit="%"
            value={stageLight}
          />
          <VoiceOrb size="sm" />
        </div>
      </div>
    </div>
  )
}
