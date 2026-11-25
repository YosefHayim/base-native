import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from 'base-native/input-group'
import { PlusMark } from 'base-native/marks'
import { StyleSheet } from 'react-native'

import copy from '@/copy/input-group.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

function ignorePress() {}

const WORD_SIZE_SAMPLES = [
  { id: 'xs', label: copy.buttonLabel, size: 'xs' },
  { id: 'sm', label: copy.buttonLabel, size: 'sm' },
] as const

const ICON_SIZE_SAMPLES = [
  { id: 'icon-xs', size: 'icon-xs' },
  { id: 'icon-sm', size: 'icon-sm' },
] as const

const BUTTON_VARIANT_SAMPLES = [
  { id: 'default', label: copy.variantDefault, variant: 'default' },
  { id: 'destructive', label: copy.variantDestructive, variant: 'destructive' },
  { id: 'outline', label: copy.variantOutline, variant: 'outline' },
  { id: 'secondary', label: copy.variantSecondary, variant: 'secondary' },
  { id: 'ghost', label: copy.variantGhost, variant: 'ghost' },
  { id: 'link', label: copy.variantLink, variant: 'link' },
] as const

function showWordSizeSample(sample: (typeof WORD_SIZE_SAMPLES)[number]) {
  return (
    <InputGroupButton key={sample.id} onPress={ignorePress} size={sample.size}>
      {sample.label}
    </InputGroupButton>
  )
}

function showIconSizeSample(sample: (typeof ICON_SIZE_SAMPLES)[number]) {
  return (
    <InputGroupButton key={sample.id} onPress={ignorePress} size={sample.size}>
      <PlusMark />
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

function InlineStartSample() {
  return (
    <InputGroup entrance="none" style={looks.group}>
      <InputGroupAddon align="inline-start">
        <InputGroupText>{copy.addon}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function InlineEndSample() {
  return (
    <InputGroup entrance="none" style={looks.group}>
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
    <InputGroup entrance="none" style={looks.group}>
      <InputGroupAddon align="block-start">
        <InputGroupText>{copy.blockStart}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function BlockEndSample() {
  return (
    <InputGroup entrance="none" style={looks.group}>
      <InputGroupTextarea placeholder={copy.messagePlaceholder} />
      <InputGroupAddon align="block-end">
        <InputGroupText>{copy.blockEnd}</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  )
}

function ButtonSizeSample() {
  return (
    <InputGroup entrance="none" style={looks.group}>
      <InputGroupAddon align="inline-start" style={looks.addonWrap}>
        {WORD_SIZE_SAMPLES.map(showWordSizeSample)}
        {ICON_SIZE_SAMPLES.map(showIconSizeSample)}
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function ButtonVariantSample() {
  return (
    <InputGroup entrance="none" style={looks.group}>
      <InputGroupAddon align="block-start" style={looks.addonWrap}>
        {BUTTON_VARIANT_SAMPLES.map(showVariantSample)}
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.searchPlaceholder} />
    </InputGroup>
  )
}

function DisabledSample() {
  return (
    <InputGroup disabled entrance="none" style={looks.group}>
      <InputGroupAddon>
        <InputGroupText>{copy.addon}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function InvalidSample() {
  return (
    <InputGroup entrance="none" invalid style={looks.group}>
      <InputGroupAddon>
        <InputGroupText>{copy.addon}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

export function InputGroupPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.addonsNote} title={copy.addonsTitle}>
        <SampleCase
          api={copy.inlineStartApi}
          name={copy.inlineStartCaption}
          span="half"
        >
          <InlineStartSample />
        </SampleCase>

        <SampleCase
          api={copy.inlineEndApi}
          name={copy.inlineEndCaption}
          span="half"
        >
          <InlineEndSample />
        </SampleCase>

        <SampleCase
          api={copy.blockStartApi}
          name={copy.blockStartCaption}
          span="half"
        >
          <BlockStartSample />
        </SampleCase>

        <SampleCase
          api={copy.blockEndApi}
          name={copy.blockEndCaption}
          span="half"
        >
          <BlockEndSample />
        </SampleCase>

        <SampleCase api={copy.sizesApi} name={copy.sizesCaption} span="half">
          <ButtonSizeSample />
        </SampleCase>

        <SampleCase
          api={copy.variantsApi}
          name={copy.variantsCaption}
          span="half"
        >
          <ButtonVariantSample />
        </SampleCase>

        <SampleCase
          api={copy.disabledApi}
          name={copy.disabledCaption}
          span="half"
        >
          <DisabledSample />
        </SampleCase>

        <SampleCase
          api={copy.invalidApi}
          name={copy.invalidCaption}
          span="half"
        >
          <InvalidSample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  group: {
    width: '100%',
  },
  addonWrap: {
    flexWrap: 'wrap',
  },
})
