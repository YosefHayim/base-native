import { design } from 'base-native/design'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { type ReactNode, useState } from 'react'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'

import en from '@/en.json'

import { FULL_PHONE_WIDTH, type PhoneKind, PhoneStage } from './phone-stage'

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

// One whole screen on a phone that people can use, and change for the other one.
export function ScreenPhone({
  hint,
  isFull = false,
  hasLightSigns = false,
  children,
}: ScreenPhoneProps) {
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
