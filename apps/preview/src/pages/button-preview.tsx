import { Button, type ButtonSize, type ButtonVariant } from 'base-native/button'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import en from '../en.json'

function ignorePress() {}

const VARIANT_SAMPLES: readonly {
  id: string
  variant: ButtonVariant
  label: string
}[] = [
  { id: 'primary', variant: 'primary', label: en.buttonPrimary },
  { id: 'destructive', variant: 'destructive', label: en.buttonDestructive },
  { id: 'outline', variant: 'outline', label: en.buttonOutline },
  { id: 'secondary', variant: 'secondary', label: en.buttonSecondary },
  { id: 'ghost', variant: 'ghost', label: en.buttonGhost },
  { id: 'link', variant: 'link', label: en.buttonLinkLook },
]

const SIZE_SAMPLES: readonly {
  id: string
  size: ButtonSize
  label: string
}[] = [
  { id: 'extraSmall', size: 'extraSmall', label: en.buttonExtraSmall },
  { id: 'small', size: 'small', label: en.buttonSmall },
  { id: 'medium', size: 'medium', label: en.buttonMedium },
  { id: 'large', size: 'large', label: en.buttonLarge },
]

const ICON_SAMPLES: readonly {
  id: string
  size: ButtonSize
  label: string
}[] = [
  { id: 'iconExtraSmall', size: 'iconExtraSmall', label: en.buttonIconMark },
  { id: 'iconSmall', size: 'iconSmall', label: en.buttonIconMark },
  { id: 'icon', size: 'icon', label: en.buttonIconMark },
  { id: 'iconLarge', size: 'iconLarge', label: en.buttonIconMark },
]

interface VariantSampleProps {
  variant: ButtonVariant
  label: string
}

interface SizeSampleProps {
  size: ButtonSize
  label: string
}

function VariantSample({ variant, label }: VariantSampleProps) {
  return <Button label={label} variant={variant} onPress={ignorePress} />
}

function SizeSample({ size, label }: SizeSampleProps) {
  return <Button label={label} size={size} onPress={ignorePress} />
}

function renderVariantSample(sample: (typeof VARIANT_SAMPLES)[number]) {
  return (
    <VariantSample
      key={sample.id}
      label={sample.label}
      variant={sample.variant}
    />
  )
}

function renderSizeSample(sample: (typeof SIZE_SAMPLES)[number]) {
  return <SizeSample key={sample.id} label={sample.label} size={sample.size} />
}

function renderIconSample(sample: (typeof ICON_SAMPLES)[number]) {
  return <SizeSample key={sample.id} label={sample.label} size={sample.size} />
}

export function ButtonPreview() {
  return (
    <View style={looks.columns}>
      <View style={looks.stack}>
        <Text style={looks.caption}>{en.buttonLooks}</Text>
        {VARIANT_SAMPLES.map(renderVariantSample)}
        <Button
          isDisabled
          label={en.buttonDisabled}
          variant="primary"
          onPress={ignorePress}
        />
      </View>
      <View style={looks.stack}>
        <Text style={looks.caption}>{en.buttonSizes}</Text>
        {SIZE_SAMPLES.map(renderSizeSample)}
        <View style={looks.iconRow}>{ICON_SAMPLES.map(renderIconSample)}</View>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  columns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  stack: {
    gap: theme.actionGap,
    alignItems: 'flex-start',
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
