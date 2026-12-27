import { type ReactNode, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import en from '@/en.json'

import { type PhoneKind, PhoneStage } from './phone-stage'

interface ScreenPhoneProps {
  // What to try on it, such as the password that works.
  hint?: string
  isFull?: boolean
  hasLightSigns?: boolean
  children: ReactNode
}

// One whole screen on a phone that people can use, and change for the other one.
export function ScreenPhone({
  hint,
  isFull = false,
  hasLightSigns = false,
  children,
}: ScreenPhoneProps) {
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
