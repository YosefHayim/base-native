import { MaskedField, type MaskKind } from 'base-native/masked-field'
import { theme } from 'base-native/theme'
import { useEffect, useState } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/masked-field.json'
import { SampleBoard, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

interface MaskSample {
  api: string
  digits: string
  label: string
  maskKind: MaskKind
  placeholder: string
}

interface MaskedControlProps {
  digits: string
  label: string
  maskKind: MaskKind
  placeholder: string
}

const MASK_SAMPLES: readonly MaskSample[] = [
  {
    api: copy.phoneApi,
    digits: copy.phoneDigits,
    label: copy.phone,
    maskKind: 'phone',
    placeholder: copy.phonePlaceholder,
  },
  {
    api: copy.dateApi,
    digits: copy.dateDigits,
    label: copy.date,
    maskKind: 'date',
    placeholder: copy.datePlaceholder,
  },
  {
    api: copy.cardApi,
    digits: copy.cardDigits,
    label: copy.card,
    maskKind: 'card',
    placeholder: copy.cardPlaceholder,
  },
]

function MaskedControl({
  digits,
  label,
  maskKind,
  placeholder,
}: MaskedControlProps) {
  const [typedDigits, setTypedDigits] = useState(digits)

  function handleType(nextDigits: string) {
    setTypedDigits(nextDigits)
  }

  return (
    <View style={looks.field}>
      <MaskedField
        digits={typedDigits}
        entrance="none"
        label={label}
        maskKind={maskKind}
        placeholder={placeholder}
        onType={handleType}
      />
    </View>
  )
}

function pickCodeFont() {
  const isIos = Platform.OS == 'ios'

  if (isIos) {
    return 'Menlo'
  }

  return 'monospace'
}

function showMaskSample(sample: MaskSample) {
  return (
    <View key={sample.maskKind} style={looks.tile}>
      <MaskedControl
        digits={sample.digits}
        label={sample.label}
        maskKind={sample.maskKind}
        placeholder={sample.placeholder}
      />
      <Text style={looks.apiLine}>{sample.api}</Text>
    </View>
  )
}

export function MaskedFieldPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.masksNote} title={copy.masksTitle}>
        {MASK_SAMPLES.map(showMaskSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const caseGap = 12
const noteLineHeight = 20
const halfTileWidth = '48%'
const halfTileMinWidth = 320

const looks = StyleSheet.create({
  tile: {
    width: halfTileWidth,
    minWidth: halfTileMinWidth,
    gap: caseGap,
    padding: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  field: {
    width: '100%',
  },
  apiLine: {
    color: theme.mutedForeground,
    fontFamily: pickCodeFont(),
    fontSize: theme.labelSize,
    lineHeight: noteLineHeight,
  },
})
