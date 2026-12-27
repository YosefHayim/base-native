import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { entrancePresets } from 'base-native/entrance'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'base-native/select'
import { Slider } from 'base-native/slider'
import { Stepper } from 'base-native/stepper'
import { Switch } from 'base-native/switch'
import { TextField } from 'base-native/text-field'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { type ReactNode, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native'

import en from '@/en.json'

import { EntranceTiles } from '../entrance-tiles'
import type { Setting, SettingKind } from './settings'

const FIRST_FIELD_WIDTH = 232
const MOST_LETTERS_IN_A_ROW = 22
const MOST_CHOICES_IN_A_ROW = 4
const MOST_STEPS_IN_A_STEPPER = 20

interface SettingFieldProps {
  setting: Setting
  shownValue: unknown
  onChange: (nextValue: unknown) => void
}

interface FieldProps<Kind> {
  name: string
  kind: Kind
  shownValue: unknown
  onChange: (nextValue: unknown) => void
}

type EntranceFieldProps = Omit<FieldProps<never>, 'kind'>

interface FieldRowProps {
  name: string
  children: ReactNode
}

interface StackedFieldProps extends FieldRowProps {
  onLayout: (layoutEvent: LayoutChangeEvent) => void
}

type ChoiceKind = Extract<SettingKind, { type: 'choice' }>
type NumberKind = Extract<SettingKind, { type: 'number' }>
type ExamplesKind = Extract<SettingKind, { type: 'examples' }>
type HandlerKind = Extract<SettingKind, { type: 'handler' }>

export function SettingField({
  setting,
  shownValue,
  onChange,
}: SettingFieldProps) {
  const { label, kind } = setting

  function handleType(typedText: string) {
    if (typedText == '' && setting.isRequired == false) {
      onChange(undefined)

      return
    }

    onChange(typedText)
  }

  switch (kind?.type) {
    case 'choice':
      return (
        <ChoiceField
          kind={kind}
          name={label}
          shownValue={shownValue}
          onChange={onChange}
        />
      )

    case 'entrance':
      return (
        <EntranceField
          name={label}
          shownValue={shownValue}
          onChange={onChange}
        />
      )

    case 'number':
      return (
        <NumberField
          kind={kind}
          name={label}
          shownValue={shownValue}
          onChange={onChange}
        />
      )

    case 'yes-no':
      return (
        <FieldRow name={label}>
          <Switch
            checked={shownValue == true}
            entrance="none"
            label={label}
            onCheckedChange={onChange}
          />
        </FieldRow>
      )

    case 'examples':
      return (
        <ExamplesField
          kind={kind}
          name={label}
          shownValue={shownValue}
          onChange={onChange}
        />
      )

    case 'handler':
      return (
        <HandlerField
          kind={kind}
          name={label}
          shownValue={shownValue}
          onChange={onChange}
        />
      )

    case 'words':
      return (
        <TextField
          entrance="none"
          label={label}
          placeholder={en.playgroundEmpty}
          value={String(shownValue ?? '')}
          onChangeText={handleType}
        />
      )

    default:
      return null
  }
}

function ExamplesField({
  name,
  kind,
  shownValue,
  onChange,
}: FieldProps<ExamplesKind>) {
  const exampleNames = Object.keys(kind.examples)

  const shownName = exampleNames.find(function isShown(exampleName) {
    return kind.examples[exampleName] == shownValue
  })

  function handleChoose(nextName: unknown) {
    onChange(kind.examples[String(nextName)])
  }

  return (
    <ChoiceField
      kind={{ type: 'choice', choices: exampleNames }}
      name={name}
      shownValue={shownName}
      onChange={handleChoose}
    />
  )
}

function HandlerField({
  name,
  kind,
  shownValue,
  onChange,
}: FieldProps<HandlerKind>) {
  function handleSwitch(isGiven: boolean) {
    if (isGiven) {
      onChange(kind.handler)

      return
    }

    onChange(undefined)
  }

  return (
    <FieldRow name={name}>
      <Switch
        checked={shownValue != null}
        entrance="none"
        onCheckedChange={handleSwitch}
      />
    </FieldRow>
  )
}

function ChoiceField({
  name,
  kind,
  shownValue,
  onChange,
}: FieldProps<ChoiceKind>) {
  const [fieldWidth, setFieldWidth] = useState(FIRST_FIELD_WIDTH)

  const { choices } = kind
  const chosen = String(shownValue ?? '')

  const letterCounts = choices.map(function countLetters(choice) {
    return choice.length
  })

  const longestRow = Math.max(...letterCounts) * choices.length

  function handleLayout(layoutEvent: LayoutChangeEvent) {
    setFieldWidth(layoutEvent.nativeEvent.layout.width)
  }

  function handleSegmentPress(nextChoice: string) {
    // Pressing the chosen segment again reports no choice at all.
    if (nextChoice != '') {
      onChange(nextChoice)
    }
  }

  const isShortRow = longestRow <= MOST_LETTERS_IN_A_ROW
  const hasFewChoices = choices.length <= MOST_CHOICES_IN_A_ROW

  if (isShortRow && hasFewChoices) {
    const segmentLook = { width: fieldWidth / choices.length }

    return (
      <StackedField name={name} onLayout={handleLayout}>
        <ToggleGroup
          entrance="none"
          type="single"
          value={chosen}
          variant="outline"
          onValueChange={handleSegmentPress}
        >
          {choices.map(function showSegment(choice) {
            return (
              <ToggleGroupItem key={choice} style={segmentLook} value={choice}>
                {choice}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
      </StackedField>
    )
  }

  return (
    <StackedField name={name} onLayout={handleLayout}>
      <Select entrance="none" value={chosen} onValueChange={onChange}>
        <SelectTrigger label={name} style={{ width: fieldWidth }}>
          <SelectValue placeholder={en.playgroundEmpty} />
        </SelectTrigger>
        <SelectContent position="popper">
          {choices.map(function showChoice(choice) {
            return (
              <SelectItem key={choice} value={choice}>
                {choice}
              </SelectItem>
            )
          })}
        </SelectContent>
      </Select>
    </StackedField>
  )
}

function EntranceField({ name, shownValue, onChange }: EntranceFieldProps) {
  const looks = useLooks(describeLooks)

  const chosenPreset = entrancePresets.find(function isShown(preset) {
    return preset == shownValue
  })

  return (
    <View style={looks.choiceField}>
      <Text style={looks.name}>{name}</Text>
      <EntranceTiles
        chosenPreset={chosenPreset}
        label={name}
        size="sm"
        onPress={onChange}
      />
    </View>
  )
}

function NumberField({
  name,
  kind,
  shownValue,
  onChange,
}: FieldProps<NumberKind>) {
  const looks = useLooks(describeLooks)
  const { least, most, step } = kind
  const stepCount = (most - least) / step
  const amount = Number(shownValue ?? least)

  function handleSlide([nextAmount]: readonly number[]) {
    onChange(nextAmount)
  }

  if (stepCount <= MOST_STEPS_IN_A_STEPPER) {
    return (
      <FieldRow name={name}>
        <Stepper
          entrance="none"
          max={most}
          min={least}
          step={step}
          value={amount}
          onValueChange={onChange}
        />
      </FieldRow>
    )
  }

  return (
    <View accessibilityLabel={name} role="group" style={looks.slideField}>
      <View style={looks.nameAndAmount}>
        <Text style={looks.name}>{name}</Text>
        <Text style={looks.amount}>{amount}</Text>
      </View>
      <Slider
        entrance="none"
        label={name}
        max={most}
        min={least}
        step={step}
        value={[amount]}
        onValueChange={handleSlide}
      />
    </View>
  )
}

function StackedField({ name, children, onLayout }: StackedFieldProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessibilityLabel={name}
      role="group"
      style={looks.choiceField}
      onLayout={onLayout}
    >
      <Text style={looks.name}>{name}</Text>
      {children}
    </View>
  )
}

function FieldRow({ name, children }: FieldRowProps) {
  const looks = useLooks(describeLooks)

  return (
    <View accessibilityLabel={name} role="group" style={looks.fieldRow}>
      <Text style={looks.name}>{name}</Text>
      {children}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    choiceField: {
      alignItems: 'flex-start',
      gap: design.captionGap,
    },
    slideField: {
      gap: design.captionGap,
    },
    fieldRow: {
      minHeight: design.controlHeightSmall,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    nameAndAmount: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    amount: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

prepareLooks(describeLooks)
