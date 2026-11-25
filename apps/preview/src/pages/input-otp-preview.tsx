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
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

function readOtpName(isDisabled: boolean) {
  if (isDisabled) {
    return copy.disabledName
  }

  return copy.defaultName
}

function readOtpApi(isDisabled: boolean) {
  if (isDisabled) {
    return copy.disabledApi
  }

  return copy.defaultApi
}

export function InputOTPPreview({ disabled = false }: InputOTPPreviewProps) {
  const isDisabled = disabled
  const caseName = readOtpName(isDisabled)
  const caseApi = readOtpApi(isDisabled)

  return (
    <SampleBoard>
      <SampleGroup note={copy.codeNote} title={copy.codeTitle}>
        <SampleCase api={caseApi} name={caseName} span="half">
          <View style={looks.field}>
            <Label entrance="none">{copy.fieldLabel}</Label>

            <InputOTP
              disabled={isDisabled}
              entrance="none"
              maxLength={codeLength}
            >
              <InputOTPGroup>
                {FIRST_CODE_SLOTS.map(showCodeSlot)}
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>{LAST_CODE_SLOTS.map(showCodeSlot)}</InputOTPGroup>
            </InputOTP>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  field: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
})
