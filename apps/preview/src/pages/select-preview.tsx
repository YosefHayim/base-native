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
import { useState } from 'react'

import copy from '@/copy/select.json'

const FRUITS: readonly string[] = [copy.apple, copy.orange, copy.banana]

interface FruitFieldsProps {
  position: SelectPosition
  size: SelectTriggerSize
}

interface SelectPreviewProps {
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

function FruitFields({ position, size }: FruitFieldsProps) {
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
          {FRUITS.map(showFruit)}
        </SelectGroup>

        <SelectScrollDownButton />
      </SelectContent>
    </>
  )
}

export function SelectPreview({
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
        <FruitFields position={position} size={size} />
      </Select>
    )
  }

  return (
    <Select value={pickedFruit} onValueChange={handleFruitChange}>
      <FruitFields position={position} size={size} />
    </Select>
  )
}
