import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  type SelectPosition,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  type SelectTriggerSize,
  SelectValue,
} from 'base-native/select'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/select.json'

const FRUITS: readonly string[] = [copy.apple, copy.orange, copy.banana]

interface FruitFieldsProps {
  fruits: readonly string[]
  position: SelectPosition
  size: SelectTriggerSize
}

interface SelectPreviewProps {
  fruits?: readonly string[]
  position?: SelectPosition
  size?: SelectTriggerSize
}

function showFruit(fruit: string) {
  return (
    <SelectItem key={fruit} value={fruit}>
      {fruit}
    </SelectItem>
  )
}

function FruitFields({ fruits, position, size }: FruitFieldsProps) {
  return (
    <>
      <SelectTrigger size={size}>
        <SelectValue placeholder={copy.placeholder} />
      </SelectTrigger>

      <SelectContent position={position}>
        <SelectScrollUpButton />

        <SelectGroup>
          <SelectLabel>{copy.groupLabel}</SelectLabel>
          <SelectSeparator />
          {fruits.map(showFruit)}
        </SelectGroup>

        <SelectScrollDownButton />
      </SelectContent>
    </>
  )
}

export function SelectPreview({
  fruits = FRUITS,
  position = 'item-aligned',
  size = 'default',
}: SelectPreviewProps) {
  const [pickedFruit, setPickedFruit] = useState<string | null>(null)

  function handleFruitChange(selected: string) {
    setPickedFruit(selected)
  }

  const isNothingPicked = pickedFruit == null

  if (isNothingPicked) {
    return (
      <Select onValueChange={handleFruitChange}>
        <FruitFields fruits={fruits} position={position} size={size} />
      </Select>
    )
  }

  return (
    <Select value={pickedFruit} onValueChange={handleFruitChange}>
      <FruitFields fruits={fruits} position={position} size={size} />
    </Select>
  )
}

const LONG_FRUITS: readonly string[] = [
  ...FRUITS,
  copy.grape,
  copy.mango,
  copy.peach,
  copy.pear,
  copy.plum,
  copy.kiwi,
  copy.melon,
]

interface SelectSample {
  caption: string
  fruits: readonly string[]
  position: SelectPosition
}

const SELECT_SAMPLES: readonly SelectSample[] = [
  {
    caption: copy.itemAligned,
    fruits: FRUITS,
    position: 'item-aligned',
  },
  {
    caption: copy.popper,
    fruits: FRUITS,
    position: 'popper',
  },
  {
    caption: copy.longList,
    fruits: LONG_FRUITS,
    position: 'item-aligned',
  },
]

const looks = StyleSheet.create({
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  sample: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function showSelectSample(sample: SelectSample) {
  return (
    <View key={sample.caption} style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>
      <SelectPreview fruits={sample.fruits} position={sample.position} />
    </View>
  )
}

export function SelectSamples() {
  return <View style={looks.stack}>{SELECT_SAMPLES.map(showSelectSample)}</View>
}
