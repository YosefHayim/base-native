import { type ReactNode, useContext, useLayoutEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import en from '@/en.json'

import { type PhoneKind, PhoneStage } from './phone-stage'
import { type PhoneGround, ScreenGroundContext } from './stage/stage-state'
import { StartAgain } from './start-again'

interface ScreenPhoneProps {
  // What to try on it, such as the password that works.
  hint?: string
  isFull?: boolean
  hasLightSigns?: boolean
  // Shows a button below the phone, in the place of the hint.
  onStartAgain?: () => void
  children: ReactNode
}

// One whole screen on a phone that people can use. The stage of a page picks
// the phone, and elsewhere the phone has its own switch.
export function ScreenPhone({
  hint,
  isFull = false,
  hasLightSigns = false,
  onStartAgain,
  children,
}: ScreenPhoneProps) {
  const ground = useContext(ScreenGroundContext)

  if (ground == null) {
    return (
      <PhoneWithSwitch
        hasLightSigns={hasLightSigns}
        hint={hint}
        isFull={isFull}
        onStartAgain={onStartAgain}
      >
        {children}
      </PhoneWithSwitch>
    )
  }

  if (ground.kind == 'window') {
    return (
      <View style={[looks.window, { height: ground.height }]}>{children}</View>
    )
  }

  return (
    <PhoneOnStage
      ground={ground}
      hasLightSigns={hasLightSigns}
      hint={hint}
      isFull={isFull}
      onStartAgain={onStartAgain}
    >
      {children}
    </PhoneOnStage>
  )
}

interface PhoneOnStageProps {
  ground: PhoneGround
  hint: string | undefined
  isFull: boolean
  hasLightSigns: boolean
  onStartAgain: (() => void) | undefined
  children: ReactNode
}

function PhoneOnStage({
  ground,
  hint,
  isFull,
  hasLightSigns,
  onStartAgain,
  children,
}: PhoneOnStageProps) {
  const { device, phoneWidth, onHint } = ground
  let shownHint = hint

  if (hint != null && onStartAgain != null) {
    shownHint = ''
  }

  // Before the first drawing, so the phone doesn't change its size after it.
  useLayoutEffect(
    function tellHint() {
      onHint(device, shownHint)
    },
    [device, shownHint, onHint],
  )

  return (
    <View>
      <PhoneStage
        device={device}
        hasLightSigns={hasLightSigns}
        isFull={isFull}
        width={phoneWidth}
      >
        {children}
      </PhoneStage>

      {onStartAgain != null && (
        <View style={looks.belowPhone}>
          <StartAgain onPress={onStartAgain} />
        </View>
      )}
    </View>
  )
}

interface PhoneWithSwitchProps {
  hint: string | undefined
  isFull: boolean
  hasLightSigns: boolean
  onStartAgain: (() => void) | undefined
  children: ReactNode
}

function PhoneWithSwitch({
  hint,
  isFull,
  hasLightSigns,
  onStartAgain,
  children,
}: PhoneWithSwitchProps) {
  const [device, setDevice] = useState<PhoneKind>('iphone')

  function chooseDevice(nextDevice: string) {
    if (nextDevice == 'iphone' || nextDevice == 'android') {
      setDevice(nextDevice)
    }
  }

  return (
    <View style={looks.place}>
      <ToggleGroup
        entrance="none"
        size="sm"
        type="single"
        value={device}
        variant="outline"
        onValueChange={chooseDevice}
      >
        <ToggleGroupItem value="iphone">{en.screenIphone}</ToggleGroupItem>
        <ToggleGroupItem value="android">{en.screenAndroid}</ToggleGroupItem>
      </ToggleGroup>

      <PhoneStage device={device} hasLightSigns={hasLightSigns} isFull={isFull}>
        {children}
      </PhoneStage>

      {onStartAgain != null && <StartAgain onPress={onStartAgain} />}
      {hint != null && onStartAgain == null && (
        <Text style={looks.hint}>{hint}</Text>
      )}
    </View>
  )
}

const looks = StyleSheet.create({
  window: {
    width: '100%',
  },
  // Below the shadow, and without a place of its own, so the phone never moves.
  belowPhone: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    alignItems: 'center',
    marginTop: 32,
  },
  place: {
    alignItems: 'center',
    gap: 28,
  },
  hint: {
    maxWidth: 420,
    // Under the shadow of the phone.
    marginTop: 20,
    color: design.mutedForeground,
    fontSize: design.labelSize,
    lineHeight: 21,
    textAlign: 'center',
  },
})
