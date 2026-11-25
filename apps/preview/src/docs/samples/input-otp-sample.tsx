import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from 'base-native/input-otp'
import { Label } from 'base-native/label'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/input-otp.json'

import { FittedSample } from './sample-frame'

interface CodePlace {
  place: number
}

export function InputOtpSample() {
  return (
    <FittedSample sampleHeight={otpSampleHeight} sampleWidth={otpSampleWidth}>
      <View style={looks.code}>
        <Label entrance="none">{copy.fieldLabel}</Label>

        <InputOTP entrance="none" maxLength={codeLength}>
          <InputOTPGroup>{openingPlaces.map(showCodePlace)}</InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>{closingPlaces.map(showCodePlace)}</InputOTPGroup>
        </InputOTP>
      </View>
    </FittedSample>
  )
}

const looks = StyleSheet.create({
  code: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
})

function showCodePlace(codePlace: CodePlace) {
  return <InputOTPSlot index={codePlace.place} key={codePlace.place} />
}

// The control sets a font size and no line height. The system font adds 3.
const systemLineExtra = 3
const labelLineHeight = theme.labelSize + systemLineExtra
const codeLength = 6
const separatorWidth = 16
const otpSampleWidth = theme.controlHeight * codeLength + separatorWidth
const otpSampleHeight = labelLineHeight + theme.captionGap + theme.controlHeight

const openingPlaces: readonly CodePlace[] = [
  { place: 0 },
  { place: 1 },
  { place: 2 },
]

const closingPlaces: readonly CodePlace[] = [
  { place: 3 },
  { place: 4 },
  { place: 5 },
]
