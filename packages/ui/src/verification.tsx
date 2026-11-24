import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from './input-otp'
import { theme } from './theme'

type EnterCodeStep = 'entering' | 'confirmed'

interface CodeSlotPart {
  slotIndex: number
}

interface CodeSlotGroups {
  firstSlots: CodeSlotPart[]
  lastSlots: CodeSlotPart[]
}

const looks = StyleSheet.create({
  screen: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
  },
  heading: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
    textAlign: 'center',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    textAlign: 'center',
  },
  codeField: {
    alignSelf: 'center',
  },
  note: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
    textAlign: 'center',
  },
})

function splitCodeSlots(code: string): CodeSlotGroups {
  const slots: CodeSlotPart[] = []

  for (let place = 0; place < code.length; place += 1) {
    slots.push({ slotIndex: place })
  }

  const halfLength = slots.length / 2
  const midpoint = Math.floor(halfLength)
  const firstSlots = slots.slice(0, midpoint)
  const lastSlots = slots.slice(midpoint)

  return { firstSlots, lastSlots }
}

function showCodeSlot(slot: CodeSlotPart) {
  return <InputOTPSlot index={slot.slotIndex} key={slot.slotIndex} />
}

function showConfirmedNote(step: EnterCodeStep, confirmedLine: string) {
  const isStillEntering = step == 'entering'

  if (isStillEntering) {
    return null
  }

  return <Text style={looks.note}>{confirmedLine}</Text>
}

interface CheckEmailProps {
  heading: string
  sentLine: string
  resendLabel: string
}

export function CheckEmail({
  heading,
  sentLine,
  resendLabel,
}: CheckEmailProps) {
  return (
    <View style={looks.screen}>
      <Text style={looks.heading}>{heading}</Text>
      <Text style={looks.line}>{sentLine}</Text>
      <Button label={resendLabel} variant="outline" />
    </View>
  )
}

interface EnterCodeProps {
  heading: string
  code: string
  verifyLabel: string
  confirmedLine: string
}

export function EnterCode({
  heading,
  code,
  verifyLabel,
  confirmedLine,
}: EnterCodeProps) {
  const [step, setStep] = useState<EnterCodeStep>('entering')
  const slotGroups = splitCodeSlots(code)

  function handleVerifyPress() {
    setStep('confirmed')
  }

  return (
    <View style={looks.screen}>
      <Text style={looks.heading}>{heading}</Text>

      <InputOTP maxLength={code.length} style={looks.codeField}>
        <InputOTPGroup>
          {slotGroups.firstSlots.map(showCodeSlot)}
        </InputOTPGroup>

        <InputOTPSeparator />

        <InputOTPGroup>
          {slotGroups.lastSlots.map(showCodeSlot)}
        </InputOTPGroup>
      </InputOTP>

      <Button label={verifyLabel} onPress={handleVerifyPress} />

      {showConfirmedNote(step, confirmedLine)}
    </View>
  )
}

interface SuccessProps {
  heading: string
  verifiedLine: string
  continueLabel: string
}

export function Success({
  heading,
  verifiedLine,
  continueLabel,
}: SuccessProps) {
  return (
    <View style={looks.screen}>
      <Text style={looks.heading}>{heading}</Text>
      <Text style={looks.line}>{verifiedLine}</Text>
      <Button label={continueLabel} />
    </View>
  )
}
