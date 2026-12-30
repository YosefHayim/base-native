import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from 'touchmade/input-otp'
import { Label } from 'touchmade/label'

import copy from '@/copy/input-otp.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

interface CodePlace {
  place: number
}

export function InputOtpCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={otpCardPictureHeight}
      cardPictureWidth={otpCardPictureWidth}
    >
      <View style={styles.code}>
        <Label entrance="none">{copy.fieldLabel}</Label>

        <InputOTP entrance="none" maxLength={codeLength}>
          <InputOTPGroup>{openingPlaces.map(showCodePlace)}</InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>{closingPlaces.map(showCodePlace)}</InputOTPGroup>
        </InputOTP>
      </View>
    </FittedCardPicture>
  )
}

const styles = StyleSheet.create({
  code: {
    alignItems: 'flex-start',
    gap: design.captionGap,
  },
})

function showCodePlace(codePlace: CodePlace) {
  return <InputOTPSlot index={codePlace.place} key={codePlace.place} />
}

// The control sets a font size and no line height. The system font adds 3.
const systemLineExtra = 3
const labelLineHeight = design.labelSize + systemLineExtra
const codeLength = 6
const separatorWidth = 16
const otpCardPictureWidth = design.controlHeight * codeLength + separatorWidth
const otpCardPictureHeight =
  labelLineHeight + design.captionGap + design.controlHeight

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
