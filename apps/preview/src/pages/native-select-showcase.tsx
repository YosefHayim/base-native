import { design } from 'base-native/design'
import { NativeSelect, NativeSelectOption } from 'base-native/native-select'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/native-select.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface CoffeeChoice {
  name: string
  cents: number
}

interface CoffeeFieldProps {
  label: string
  choices: readonly CoffeeChoice[]
  chosenName: string
  onChoose: (name: string) => void
}

export function NativeSelectShowcase() {
  const [sizeName, setSizeName] = useState('Medium')
  const [milkName, setMilkName] = useState('Oat')

  const sizeCents = readCents(copy.showcaseSizes, sizeName)
  const milkCents = readCents(copy.showcaseMilks, milkName)
  const totalCents = sizeCents + milkCents
  const totalEuros = (totalCents / 100).toFixed(2)

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <CoffeeField
        choices={copy.showcaseSizes}
        chosenName={sizeName}
        label={copy.showcaseSize}
        onChoose={setSizeName}
      />
      <CoffeeField
        choices={copy.showcaseMilks}
        chosenName={milkName}
        label={copy.showcaseMilk}
        onChoose={setMilkName}
      />

      <View style={[looks.row, looks.totalRow]}>
        <Text style={looks.label}>{copy.showcaseTotal}</Text>
        <Text accessibilityLiveRegion="polite" style={looks.total}>
          €{totalEuros}
        </Text>
      </View>
    </ShowcaseSheet>
  )
}

function CoffeeField({
  label,
  choices,
  chosenName,
  onChoose,
}: CoffeeFieldProps) {
  return (
    <View style={looks.row}>
      <Text style={looks.label}>{label}</Text>

      <NativeSelect
        entrance="none"
        style={looks.trigger}
        value={chosenName}
        onValueChange={onChoose}
      >
        {choices.map(function showChoice(choice) {
          return (
            <NativeSelectOption key={choice.name} value={choice.name}>
              {choice.name}
            </NativeSelectOption>
          )
        })}
      </NativeSelect>
    </View>
  )
}

function readCents(choices: readonly CoffeeChoice[], chosenName: string) {
  const chosen = choices.find(function isChosen(choice) {
    return choice.name == chosenName
  })

  if (chosen == null) {
    return 0
  }

  return chosen.cents
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  trigger: {
    width: 160,
  },
  totalRow: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  total: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
  },
})
