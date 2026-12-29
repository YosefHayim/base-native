import { useState } from 'react'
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
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const codeLength = 6

interface CodeSlotPart {
  slotIndex: number
}

interface InputOTPExamplesProps {
  disabled?: boolean
}

interface CodeTile {
  id: string
  name: string
  api: string
  isDisabled: boolean
  isInvalid: boolean
  isSuccess: boolean
  isRequired: boolean
  typedCode: string | null
}

interface CodeSampleProps {
  isDisabled: boolean
  isInvalid: boolean
  isSuccess: boolean
  isRequired: boolean
  typedCode: string | null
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

function readOtpName(isDisabled: boolean) {
  const isFieldDisabled = isDisabled

  if (isFieldDisabled) {
    return copy.disabledName
  }

  return copy.defaultName
}

function readOtpApi(isDisabled: boolean) {
  const isFieldDisabled = isDisabled

  if (isFieldDisabled) {
    return copy.disabledApi
  }

  return copy.defaultApi
}

function readInitialCode(typedCode: string | null) {
  const isCodeMissing = typedCode == null

  if (isCodeMissing) {
    return ''
  }

  return typedCode
}

function readCodeTiles(isDisabled: boolean): readonly CodeTile[] {
  const primaryName = readOtpName(isDisabled)
  const primaryApi = readOtpApi(isDisabled)

  return [
    {
      id: 'primary',
      name: primaryName,
      api: primaryApi,
      isDisabled,
      isInvalid: false,
      isSuccess: false,
      isRequired: false,
      typedCode: null,
    },
    {
      id: 'invalid',
      name: copy.invalidName,
      api: copy.invalidApi,
      isDisabled: false,
      isInvalid: true,
      isSuccess: false,
      isRequired: false,
      typedCode: null,
    },
    {
      id: 'success',
      name: copy.successName,
      api: copy.successApi,
      isDisabled: false,
      isInvalid: false,
      isSuccess: true,
      isRequired: false,
      typedCode: copy.letterCode,
    },
    {
      id: 'required',
      name: copy.requiredName,
      api: copy.requiredApi,
      isDisabled: false,
      isInvalid: false,
      isSuccess: false,
      isRequired: true,
      typedCode: null,
    },
  ]
}

function CodeSample({
  isDisabled,
  isInvalid,
  isSuccess,
  isRequired,
  typedCode,
}: CodeSampleProps) {
  const [keptCode, setKeptCode] = useState(readInitialCode(typedCode))

  function handleCodeChangeEvent(nextCode: string) {
    setKeptCode(nextCode)
  }

  return (
    <View style={looks.field}>
      <Label entrance="none">{copy.fieldLabel}</Label>

      <InputOTP
        disabled={isDisabled}
        entrance="none"
        invalid={isInvalid}
        maxLength={codeLength}
        required={isRequired}
        success={isSuccess}
        value={keptCode}
        onChangeText={handleCodeChangeEvent}
      >
        <InputOTPGroup>{FIRST_CODE_SLOTS.map(showCodeSlot)}</InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>{LAST_CODE_SLOTS.map(showCodeSlot)}</InputOTPGroup>
      </InputOTP>
    </View>
  )
}

function showCodeTile(tile: CodeTile) {
  return (
    <ExampleCase key={tile.id} api={tile.api} name={tile.name} span="half">
      <CodeSample
        isDisabled={tile.isDisabled}
        isInvalid={tile.isInvalid}
        isRequired={tile.isRequired}
        isSuccess={tile.isSuccess}
        typedCode={tile.typedCode}
      />
    </ExampleCase>
  )
}

export function InputOTPExamples({ disabled = false }: InputOTPExamplesProps) {
  const isDisabled = disabled
  const codeTiles = readCodeTiles(isDisabled)

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.codeNote} title={copy.codeTitle}>
        {codeTiles.map(showCodeTile)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  field: {
    alignItems: 'flex-start',
    gap: design.captionGap,
  },
})
