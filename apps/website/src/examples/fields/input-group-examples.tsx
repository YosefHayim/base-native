import { StyleSheet } from 'react-native'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from 'touchmade/input-group'
import { PlusMark } from 'touchmade/marks'

import copy from '@/copy/input-group.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

function ignorePress() {}

const WORD_SIZE_EXAMPLES = [
  { id: 'xs', label: copy.buttonLabel, size: 'xs' },
  { id: 'sm', label: copy.buttonLabel, size: 'sm' },
] as const

const ICON_SIZE_EXAMPLES = [
  { id: 'icon-xs', size: 'icon-xs' },
  { id: 'icon-sm', size: 'icon-sm' },
] as const

const BUTTON_VARIANT_EXAMPLES = [
  { id: 'primary', label: copy.variantDefault, variant: 'primary' },
  { id: 'destructive', label: copy.variantDestructive, variant: 'destructive' },
  { id: 'outline', label: copy.variantOutline, variant: 'outline' },
  { id: 'secondary', label: copy.variantSecondary, variant: 'secondary' },
  { id: 'ghost', label: copy.variantGhost, variant: 'ghost' },
  { id: 'link', label: copy.variantLink, variant: 'link' },
] as const

function showWordSizeExample(example: (typeof WORD_SIZE_EXAMPLES)[number]) {
  return (
    <InputGroupButton
      key={example.id}
      onPress={ignorePress}
      size={example.size}
    >
      {example.label}
    </InputGroupButton>
  )
}

function showIconSizeExample(example: (typeof ICON_SIZE_EXAMPLES)[number]) {
  return (
    <InputGroupButton
      key={example.id}
      onPress={ignorePress}
      size={example.size}
    >
      <PlusMark />
    </InputGroupButton>
  )
}

function showVariantExample(example: (typeof BUTTON_VARIANT_EXAMPLES)[number]) {
  return (
    <InputGroupButton
      key={example.id}
      onPress={ignorePress}
      variant={example.variant}
    >
      {example.label}
    </InputGroupButton>
  )
}

function InlineStartExample() {
  return (
    <InputGroup entrance="none" style={styles.group}>
      <InputGroupAddon align="inline-start">
        <InputGroupText>{copy.addon}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function InlineEndExample() {
  return (
    <InputGroup entrance="none" style={styles.group}>
      <InputGroupInput placeholder={copy.searchPlaceholder} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton onPress={ignorePress}>
          {copy.buttonLabel}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

function BlockStartExample() {
  return (
    <InputGroup entrance="none" style={styles.group}>
      <InputGroupAddon align="block-start">
        <InputGroupText>{copy.blockStart}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function BlockEndExample() {
  return (
    <InputGroup entrance="none" style={styles.group}>
      <InputGroupTextarea placeholder={copy.messagePlaceholder} />
      <InputGroupAddon align="block-end">
        <InputGroupText>{copy.blockEnd}</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  )
}

function ButtonSizeExample() {
  return (
    <InputGroup entrance="none" style={styles.group}>
      <InputGroupAddon align="block-start" style={styles.addonWrap}>
        {WORD_SIZE_EXAMPLES.map(showWordSizeExample)}
        {ICON_SIZE_EXAMPLES.map(showIconSizeExample)}
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function ButtonVariantExample() {
  return (
    <InputGroup entrance="none" style={styles.group}>
      <InputGroupAddon align="block-start" style={styles.addonWrap}>
        {BUTTON_VARIANT_EXAMPLES.map(showVariantExample)}
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.searchPlaceholder} />
    </InputGroup>
  )
}

function DisabledExample() {
  return (
    <InputGroup disabled entrance="none" style={styles.group}>
      <InputGroupAddon>
        <InputGroupText>{copy.addon}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

function InvalidExample() {
  return (
    <InputGroup entrance="none" invalid style={styles.group}>
      <InputGroupAddon>
        <InputGroupText>{copy.addon}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.placeholder} />
    </InputGroup>
  )
}

export function InputGroupExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.addonsNote} title={copy.addonsTitle}>
        <ExampleCase
          api={copy.inlineStartApi}
          name={copy.inlineStartCaption}
          span="half"
        >
          <InlineStartExample />
        </ExampleCase>

        <ExampleCase
          api={copy.inlineEndApi}
          name={copy.inlineEndCaption}
          span="half"
        >
          <InlineEndExample />
        </ExampleCase>

        <ExampleCase
          api={copy.blockStartApi}
          name={copy.blockStartCaption}
          span="half"
        >
          <BlockStartExample />
        </ExampleCase>

        <ExampleCase
          api={copy.blockEndApi}
          name={copy.blockEndCaption}
          span="half"
        >
          <BlockEndExample />
        </ExampleCase>

        <ExampleCase api={copy.sizesApi} name={copy.sizesCaption} span="half">
          <ButtonSizeExample />
        </ExampleCase>

        <ExampleCase
          api={copy.variantsApi}
          name={copy.variantsCaption}
          span="half"
        >
          <ButtonVariantExample />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledCaption}
          span="half"
        >
          <DisabledExample />
        </ExampleCase>

        <ExampleCase
          api={copy.invalidApi}
          name={copy.invalidCaption}
          span="half"
        >
          <InvalidExample />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  group: {
    width: '100%',
  },
  addonWrap: {
    flexWrap: 'wrap',
  },
})
