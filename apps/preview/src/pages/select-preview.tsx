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
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const ALIGNED_POSITION = 'item-aligned' as const
const NO_ENTRANCE = 'none' as const

const FRUITS: readonly string[] = [copy.apple, copy.orange, copy.banana]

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

interface SelectCase {
  api: string
  fruits: readonly string[]
  name: string
  position: SelectPosition
}

const SELECT_CASES: readonly SelectCase[] = [
  {
    api: copy.itemAlignedApi,
    fruits: FRUITS,
    name: copy.itemAligned,
    position: ALIGNED_POSITION,
  },
  {
    api: copy.popperApi,
    fruits: FRUITS,
    name: copy.popper,
    position: 'popper',
  },
  {
    api: copy.longListApi,
    fruits: LONG_FRUITS,
    name: copy.longList,
    position: ALIGNED_POSITION,
  },
]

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
  position = ALIGNED_POSITION,
  size = 'default',
}: SelectPreviewProps) {
  const [pickedFruit, setPickedFruit] = useState<string | null>(null)

  function handleFruitChange(selected: string) {
    setPickedFruit(selected)
  }

  const isNothingPicked = pickedFruit == null

  if (isNothingPicked) {
    return (
      <Select entrance={NO_ENTRANCE} onValueChange={handleFruitChange}>
        <FruitFields fruits={fruits} position={position} size={size} />
      </Select>
    )
  }

  return (
    <Select
      entrance={NO_ENTRANCE}
      value={pickedFruit}
      onValueChange={handleFruitChange}
    >
      <FruitFields fruits={fruits} position={position} size={size} />
    </Select>
  )
}

function showSelectCase(selectCase: SelectCase) {
  return (
    <SampleCase
      key={selectCase.name}
      api={selectCase.api}
      name={selectCase.name}
      span="half"
    >
      <SelectPreview
        fruits={selectCase.fruits}
        position={selectCase.position}
      />
    </SampleCase>
  )
}

export function SelectSamples() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.listsNote} title={copy.listsTitle}>
        {SELECT_CASES.map(showSelectCase)}
      </SampleGroup>
    </SampleBoard>
  )
}
