import { lazy, type PointerEvent, Suspense, useEffect, useState } from 'react'
import { Button } from 'touchmade/button'
import { ConfirmSlider } from 'touchmade/confirm-slider'
import type { Corners } from 'touchmade/design'
import { Dial } from 'touchmade/dial'
import { Liquid } from 'touchmade/press-movements/liquid'
import { Switch } from 'touchmade/switch'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import { PhoneStage } from '@/docs/stages/phone-stage'
import { waitUntilIdle } from '@/docs/window/wait-until-idle'
import { WakingPart } from '@/docs/window/waking-part'

import { writeHueColor } from './brand-hue'
import { FeelKeyRules, feelKeys } from './feel-keys'
import { firstScreens } from './late-sections'
import { useFirstSweep } from './use-first-sweep'
import { usePulse } from './use-pulse'
import words from './words.json'

const { bench, call } = words

const CallTry = lazy(async function loadCall() {
  const part = await import('./call-try')

  return { default: part.CallTry }
})

// Only seen after somebody pays, and it brings every illustration of the kit.
async function loadSuccessScreen() {
  const part = await import('touchmade/success-screen')

  return { default: part.SuccessScreen }
}

const SuccessScreen = lazy(loadSuccessScreen)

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

  // Once the page rests, so the phone isn't empty when somebody pays.
  useEffect(function loadPaidScreen() {
    return waitUntilIdle(function loadAhead() {
      loadSuccessScreen().catch(function leaveToTheScreen() {})
    })
  }, [])

  const chosenFeel = feelKeys.find(function isChosen({ name }) {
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
      data-page-design=""
      data-theme-scope="dark"
      id="front-bench"
      onFocusCapture={rememberTouched}
      onKeyDownCapture={endSweep}
      onPointerDownCapture={handleTouch}
      onPointerLeave={restPhone}
      onPointerMove={followPointer}
      role="group"
    >
      <div aria-hidden="true" id="front-sparks" ref={sparksRef} />

      <div className="front-side" id="front-feel">
        <div className="front-group" id="front-feels">
          <FeelKeyRules />
          <p>{bench.feel}</p>

          {feelKeys.map(function showFeel(feel) {
            let variant: 'primary' | 'secondary' = 'secondary'

            if (feel.name == feelName) {
              variant = 'primary'
            }

            return (
              <div className="front-key" data-feel={feel.name} key={feel.name}>
                <Button
                  label={feel.name}
                  movement={feel.large}
                  onPress={function chooseFeel() {
                    setFeelName(feel.name)
                    sendPulse()
                  }}
                  size="lg"
                  variant={variant}
                />
              </div>
            )
          })}
        </div>

        <div id="front-pay">
          <ConfirmSlider
            confirmed={isPaid}
            confirmedLabel={bench.paid}
            label={bench.pay}
            onConfirm={handlePaid}
          />
        </div>
      </div>

      <div id="front-middle">
        <div
          data-page-design=""
          data-theme-scope={screenTheme}
          id="front-phone"
          ref={phoneRef}
        >
          <PhoneStage
            device="iphone"
            hasLightSigns={screen == 'call' && isPaid == false}
            isFull={screen == 'call' && isPaid == false}
            width={240}
          >
            {isPaid == false && screen == 'signIn' && (
              <WakingPart
                name="signIn"
                partProps={{ movement }}
                parts={firstScreens}
                placeId="front-sign-in"
              />
            )}
            {isPaid == false && screen == 'call' && (
              <Suspense fallback={null}>
                <CallTry onClose={showSignIn} />
              </Suspense>
            )}
            {isPaid && (
              <Suspense fallback={null}>
                <SuccessScreen
                  line={bench.paidLine}
                  onDone={showSignIn}
                  title={bench.paidTitle}
                />
              </Suspense>
            )}
          </PhoneStage>
        </div>
      </div>

      <div className="front-side" id="front-look">
        <div className="front-group" id="front-color">
          <p>{bench.color}</p>

          <Dial
            label={bench.color}
            max={359}
            onValueChange={handleHue}
            size="lg"
            unit="°"
            value={hue}
          />

          <div className="front-colors">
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

        <div className="front-group" id="front-finish">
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

          <div className="front-switch">
            <p>{bench.darkScreen}</p>
            <Switch
              checked={screenTheme == 'dark'}
              label={bench.darkScreen}
              onCheckedChange={handleDarkScreen}
            />
          </div>
        </div>

        <div id="front-screens">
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
      </div>
    </div>
  )
}
