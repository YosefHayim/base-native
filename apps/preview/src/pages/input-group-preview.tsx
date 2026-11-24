import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from 'base-native/input-group'
import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/input-group.json'

const FULL_LINE = '100%'

function ignorePress() {}

const BUTTON_SIZE_SAMPLES = [
  { id: 'xs', label: copy.buttonLabel, size: 'xs' },
  { id: 'sm', label: copy.buttonLabel, size: 'sm' },
  { id: 'icon-xs', label: copy.iconMark, size: 'icon-xs' },
  { id: 'icon-sm', label: copy.iconMark, size: 'icon-sm' },
] as const

const BUTTON_VARIANT_SAMPLES = [
  { id: 'default', label: copy.variantDefault, variant: 'default' },
  { id: 'destructive', label: copy.variantDestructive, variant: 'destructive' },
  { id: 'outline', label: copy.variantOutline, variant: 'outline' },
  { id: 'secondary', label: copy.variantSecondary, variant: 'secondary' },
  { id: 'ghost', label: copy.variantGhost, variant: 'ghost' },
  { id: 'link', label: copy.variantLink, variant: 'link' },
] as const

const GROUP_STATE_SAMPLES = [
  {
    id: 'disabled',
    caption: copy.disabledCaption,
    disabled: true,
    invalid: false,
  },
  {
    id: 'invalid',
    caption: copy.invalidCaption,
    disabled: false,
    invalid: true,
  },
] as const

function showSizeSample(sample: (typeof BUTTON_SIZE_SAMPLES)[number]) {
  return (
    <InputGroupButton key={sample.id} onPress={ignorePress} size={sample.size}>
      {sample.label}
    </InputGroupButton>
  )
}

function showVariantSample(sample: (typeof BUTTON_VARIANT_SAMPLES)[number]) {
  return (
    <InputGroupButton
      key={sample.id}
      onPress={ignorePress}
      variant={sample.variant}
    >
      {sample.label}
    </InputGroupButton>
  )
}

interface SampleProps {
  caption: string
  children: ReactNode
}

function Sample({ caption, children }: SampleProps) {
  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{caption}</Text>
      {children}
    </View>
  )
}

function InlineStartSample() {
  return (
    <InputGroup style={looks.group}>
      <InputGroupAddon align="inline-start">
        <InputGroupText>{copy.addon}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function InlineEndSample() {
  return (
    <InputGroup style={looks.group}>
      <InputGroupInput placeholder={copy.searchPlaceholder} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton onPress={ignorePress}>
          {copy.buttonLabel}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

function BlockStartSample() {
  return (
    <InputGroup style={looks.group}>
      <InputGroupAddon align="block-start">
        <InputGroupText>{copy.blockStart}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function BlockEndSample() {
  return (
    <InputGroup style={looks.group}>
      <InputGroupTextarea placeholder={copy.messagePlaceholder} />
      <InputGroupAddon align="block-end">
        <InputGroupText>{copy.blockEnd}</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  )
}

function ButtonSizeSample() {
  return (
    <InputGroup style={looks.group}>
      <InputGroupAddon align="inline-start" style={looks.addonWrap}>
        {BUTTON_SIZE_SAMPLES.map(showSizeSample)}
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function ButtonVariantSample() {
  return (
    <InputGroup style={looks.group}>
      <InputGroupAddon align="block-start" style={looks.addonWrap}>
        {BUTTON_VARIANT_SAMPLES.map(showVariantSample)}
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.searchPlaceholder} />
    </InputGroup>
  )
}

function showStateSample(sample: (typeof GROUP_STATE_SAMPLES)[number]) {
  return (
    <Sample caption={sample.caption} key={sample.id}>
      <InputGroup
        disabled={sample.disabled}
        invalid={sample.invalid}
        style={looks.group}
      >
        <InputGroupAddon>
          <InputGroupText>{copy.addon}</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder={copy.placeholder} />
      </InputGroup>
    </Sample>
  )
}

export function InputGroupPreview() {
  return (
    <View style={looks.column}>
      <Sample caption={copy.inlineStartCaption}>
        <InlineStartSample />
      </Sample>

      <Sample caption={copy.inlineEndCaption}>
        <InlineEndSample />
      </Sample>

      <Sample caption={copy.blockStartCaption}>
        <BlockStartSample />
      </Sample>

      <Sample caption={copy.blockEndCaption}>
        <BlockEndSample />
      </Sample>

      <Sample caption={copy.sizesCaption}>
        <ButtonSizeSample />
      </Sample>

      <Sample caption={copy.variantsCaption}>
        <ButtonVariantSample />
      </Sample>

      {GROUP_STATE_SAMPLES.map(showStateSample)}
    </View>
  )
}

const looks = StyleSheet.create({
  column: {
    width: FULL_LINE,
    maxWidth: theme.dialogMaxWidth,
    gap: theme.dialogGap,
  },
  sample: {
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  group: {
    width: FULL_LINE,
  },
  addonWrap: {
    flexWrap: 'wrap',
  },
})
