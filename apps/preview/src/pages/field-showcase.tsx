import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSeparator,
} from 'base-native/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from 'base-native/input-group'
import { Switch } from 'base-native/switch'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/field.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const HIGHEST_MEAL_LIMIT = 75

export function FieldShowcase() {
  const [meals, setMeals] = useState(copy.showcaseMeals)
  const [needsReceipts, setNeedsReceipts] = useState(true)
  const [isSaved, setIsSaved] = useState(false)
  const mealLimit = Number(meals)
  const isWithinLimit = mealLimit > 0 && mealLimit <= HIGHEST_MEAL_LIMIT
  const isTooHigh = isWithinLimit == false

  function handleMeals(typed: string) {
    setMeals(typed)
    setIsSaved(false)
  }

  function handleReceipts(isOn: boolean) {
    setNeedsReceipts(isOn)
    setIsSaved(false)
  }

  function handleSave() {
    setIsSaved(true)
  }

  function readSaveLabel() {
    if (isSaved) {
      return copy.showcaseSaved
    }

    return copy.showcaseSave
  }

  const saveLabel = readSaveLabel()

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <Field entrance="none" invalid={isTooHigh}>
        <FieldLabel>{copy.showcaseMealsLabel}</FieldLabel>
        <InputGroup entrance="none" invalid={isTooHigh}>
          <InputGroupAddon>
            <InputGroupText>{copy.showcaseCurrency}</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput value={meals} onChangeText={handleMeals} />
        </InputGroup>
        {isTooHigh && <FieldError>{copy.showcaseMealsError}</FieldError>}
        {isWithinLimit && (
          <FieldDescription>{copy.showcaseMealsNote}</FieldDescription>
        )}
      </Field>

      <FieldSeparator />

      <Field entrance="none" orientation="horizontal">
        <FieldContent>
          <FieldLabel>{copy.showcaseReceiptLabel}</FieldLabel>
          <FieldDescription>{copy.showcaseReceiptNote}</FieldDescription>
        </FieldContent>
        <Switch
          entrance="none"
          label={copy.showcaseReceiptLabel}
          checked={needsReceipts}
          onCheckedChange={handleReceipts}
        />
      </Field>

      <Button
        entrance="none"
        disabled={isTooHigh || isSaved}
        label={saveLabel}
        onPress={handleSave}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})
