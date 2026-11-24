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

const codeLength = 6

interface CodeSlotPart {
  slotIndex: number
}

const FIRST_CODE_SLOTS: readonly CodeSlotPart[] = [
  { slotIndex: 0 },
  { slotIndex: 1 },
  { slotIndex: 2 },
]

const LAST_CODE_SLOTS: readonly CodeSlotPart[] = [
  { slotIndex: 3 },
  { slotIndex: 4 },
  { slotIndex: 5 },
]

function showCodeSlot(slot: CodeSlotPart) {
  return <InputOTPSlot index={slot.slotIndex} key={slot.slotIndex} />
}

interface InputOTPPreviewProps {
  disabled?: boolean
}

export function InputOTPPreview({ disabled = false }: InputOTPPreviewProps) {
  return (
    <View style={looks.field}>
      <Label>{copy.fieldLabel}</Label>

      <InputOTP disabled={disabled} maxLength={codeLength}>
        <InputOTPGroup>{FIRST_CODE_SLOTS.map(showCodeSlot)}</InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>{LAST_CODE_SLOTS.map(showCodeSlot)}</InputOTPGroup>
      </InputOTP>
    </View>
  )
}

const looks = StyleSheet.create({
  field: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
})
