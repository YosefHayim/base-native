import { lazy, type PointerEvent, Suspense, useState } from 'react'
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
import { SuccessScreen } from 'touchmade/success-screen'
import { Switch } from 'touchmade/switch'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import { PhoneStage } from '@/docs/stages/phone-stage'

import { writeHueColor } from './brand-hue'
import { SignInTry } from './sign-in-try'
import { useFirstSweep } from './use-first-sweep'
import { usePulse } from './use-pulse'
import words from './words.json'

const { bench, call } = words

const CallTry = lazy(async function loadCall() {
  const part = await import('./call-try')

  return { default: part.CallTry }
})

const feels: readonly { name: string; movement: PressMovement }[] = [
  { name: 'Liquid', movement: Liquid },
  { name: 'Jelly', movement: Jelly },
  { name: 'Magnet', movement: Magnet },
  { name: 'Key', movement: Key },
  { name: 'Ink', movement: Ink },
]

// How far the phone turns towards the pointer, in degrees from side to side.
const TILT_DEGREES = 10

const PAID_SCREEN_MILLISECONDS = 3600

export const FIRST_HUE = 228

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
  const [hue, setHue] = useState(FIRST_HUE)
  const [feelName, setFeelName] = useState('Liquid')
  const [screenTheme, setScreenTheme] = useState<ThemeMode>('light')
  const [isPaid, setIsPaid] = useState(false)
  const [screen, setScreen] = useState('signIn')
  const { sparksRef, phoneRef, rememberTouched, sendPulse } = usePulse()
  const endSweep = useFirstSweep({
    restingHue: FIRST_HUE,
    onHueChange: wearHue,
  })

  const chosenFeel = feels.find(function isChosen({ name }) {
    return name == feelName
  })
  const movement = chosenFeel?.movement ?? Liquid

  function wearHue(nextHue: number) {
    setHue(nextHue)
    onLookChange({ ...look, brand: writeHueColor(nextHue) })
  }

  function handleHue(nextHue: number) {
    wearHue(nextHue)
    sendPulse()
  }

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

  function handleTouch(event: PointerEvent<HTMLDivElement>) {
    endSweep()
    rememberTouched(event)
  }

  function handleCorners(corners: string) {
    if (corners == 'square' || corners == 'soft' || corners == 'round') {
      onLookChange({ ...look, corners })
      sendPulse()
    }
  }

  function handleDarkScreen(isDark: boolean) {
    sendPulse()

    if (isDark) {
      setScreenTheme('dark')

      return
    }

    setScreenTheme('light')
  }

  function handlePaid() {
    setIsPaid(true)
    sendPulse()

    setTimeout(function askAgain() {
      setIsPaid(false)
    }, PAID_SCREEN_MILLISECONDS)
  }

  function showSignIn() {
    setIsPaid(false)
    setScreen('signIn')
  }

  function handleScreen(nextScreen: string) {
    if (nextScreen != '') {
      setScreen(nextScreen)
      sendPulse()
    }
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for forms
    <div
      aria-label={bench.label}
      data-rows-design=""
      data-theme-scope="dark"
      id="next-bench"
      onFocusCapture={rememberTouched}
      onKeyDownCapture={endSweep}
      onPointerDownCapture={handleTouch}
      onPointerLeave={restPhone}
      onPointerMove={followPointer}
      role="group"
    >
      <div aria-hidden="true" id="next-sparks" ref={sparksRef} />

      <div className="next-side" id="next-feel">
        <div className="next-group" id="next-feels">
          <p>{bench.feel}</p>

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
                  sendPulse()
                }}
                size="lg"
                variant={variant}
              />
            )
          })}
        </div>

        <div id="next-pay">
          <ConfirmSlider
            confirmed={isPaid}
            confirmedLabel={bench.paid}
            label={bench.pay}
            onConfirm={handlePaid}
          />
        </div>
      </div>

      <div id="next-middle">
        <div
          data-rows-design=""
          data-theme-scope={screenTheme}
          id="next-phone"
          ref={phoneRef}
        >
          <PhoneStage
            device="iphone"
            hasLightSigns={screen == 'call' && isPaid == false}
            isFull={screen == 'call' && isPaid == false}
            width={250}
          >
            {isPaid == false && screen == 'signIn' && (
              <SignInTry movement={movement} />
            )}
            {isPaid == false && screen == 'call' && (
              <Suspense fallback={null}>
                <CallTry onClose={showSignIn} />
              </Suspense>
            )}
            {isPaid && (
              <SuccessScreen
                line={bench.paidLine}
                onDone={showSignIn}
                title={bench.paidTitle}
              />
            )}
          </PhoneStage>
        </div>

        <ToggleGroup
          label={call.screens}
          onValueChange={handleScreen}
          type="single"
          value={screen}
          variant="outline"
        >
          {call.tabs.map(function showTab({ name, value }) {
            return (
              <ToggleGroupItem key={value} label={name} value={value}>
                {name}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
      </div>

      <div className="next-side" id="next-look">
        <div className="next-group" id="next-color">
          <p>{bench.color}</p>

          <Dial
            label={bench.color}
            max={359}
            onValueChange={handleHue}
            size="lg"
            unit="°"
            value={hue}
          />

          <div className="next-colors">
            {words.colors.map(function showColor(color) {
              return (
                <button
                  aria-label={color.name}
                  aria-pressed={color.hue == hue}
                  key={color.name}
                  onClick={function wearColor() {
                    handleHue(color.hue)
                  }}
                  style={{ color: writeHueColor(color.hue) }}
                  title={color.name}
                  type="button"
                />
              )
            })}
          </div>
        </div>

        <div className="next-group" id="next-finish">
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
        </div>
      </div>
    </div>
  )
}
