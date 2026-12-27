import { type ReactNode, useContext, useState } from 'react'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { design } from 'touchmade/design'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import en from '@/en.json'
import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'

import { FULL_PHONE_WIDTH, type PhoneKind, PhoneStage } from './phone-stage'
import { ScreenGroundContext } from './stage/stage-state'

interface ScreenPhoneProps {
  // What to try on it, such as the password that works.
  hint?: string
  isFull?: boolean
  hasLightSigns?: boolean
  children: ReactNode
}

// The edges of the page and of the stage around the phone.
const ROOM_BESIDE_PHONE = 84
const NARROWEST_PHONE = 220
const ROOM_FOR_HINT = 60

// One whole screen on a phone that people can use. On the stage of a page the
// bar in front picks the phone, and elsewhere the phone has its own switch.
export function ScreenPhone({
  hint,
  isFull = false,
  hasLightSigns = false,
  children,
}: ScreenPhoneProps) {
  const ground = useContext(ScreenGroundContext)

  if (ground == null) {
    return (
      <PhoneWithSwitch
        hasLightSigns={hasLightSigns}
        hint={hint}
        isFull={isFull}
      >
        {children}
      </PhoneWithSwitch>
    )
  }

  if (ground.kind == 'window') {
    return <View style={looks.window}>{children}</View>
  }

  const { device, room } = ground
  let roomForPhone = room.height

  if (hint != null) {
    roomForPhone = room.height - ROOM_FOR_HINT
  }

  const widthScale = room.width / PHONE_WIDTH
  const heightScale = roomForPhone / PHONE_HEIGHT

  return (
    <View style={looks.placeOnStage}>
      <PhoneStage
        device={device}
        hasLightSigns={hasLightSigns}
        isFull={isFull}
        width={PHONE_WIDTH * Math.min(widthScale, heightScale)}
      >
        {children}
      </PhoneStage>

      {hint != null && (
        <Text numberOfLines={2} style={looks.hintOnStage}>
          {hint}
        </Text>
      )}
    </View>
  )
}

interface PhoneWithSwitchProps {
  hint: string | undefined
  isFull: boolean
  hasLightSigns: boolean
  children: ReactNode
}

function PhoneWithSwitch({
  hint,
  isFull,
  hasLightSigns,
  children,
}: PhoneWithSwitchProps) {
  const [device, setDevice] = useState<PhoneKind>('iphone')

  const viewport = useWindowDimensions()
  const roomForPhone = viewport.width - ROOM_BESIDE_PHONE
  const widestThatFits = Math.min(FULL_PHONE_WIDTH, roomForPhone)
  const phoneWidth = Math.max(NARROWEST_PHONE, widestThatFits)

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

      <PhoneStage
        device={device}
        hasLightSigns={hasLightSigns}
        isFull={isFull}
        width={phoneWidth}
      >
        {children}
      </PhoneStage>

      {hint != null && <Text style={looks.hint}>{hint}</Text>}
    </View>
  )
}

const looks = StyleSheet.create({
  window: {
    width: '100%',
    flex: 1,
    minHeight: 0,
  },
  placeOnStage: {
    alignItems: 'center',
    gap: 20,
  },
  hintOnStage: {
    height: 40,
    maxWidth: 420,
    color: design.foreground,
    fontSize: 13,
    lineHeight: 20,
    opacity: 0.72,
    textAlign: 'center',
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
