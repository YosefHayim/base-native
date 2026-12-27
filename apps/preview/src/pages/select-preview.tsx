import { design } from 'base-native/design'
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
import { StyleSheet, Text } from 'react-native'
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
  openLine: string
  position: SelectPosition
}

const SELECT_CASES: readonly SelectCase[] = [
  {
    api: copy.itemAlignedApi,
    fruits: FRUITS,
    name: copy.itemAligned,
    openLine: copy.itemAlignedLine,
    position: ALIGNED_POSITION,
  },
  {
    api: copy.popperApi,
    fruits: FRUITS,
    name: copy.popper,
    openLine: copy.popperLine,
    position: 'popper',
  },
  {
    api: copy.longListApi,
    fruits: LONG_FRUITS,
    name: copy.longList,
    openLine: copy.longListLine,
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
      <SelectTrigger label={copy.fruitLabel} size={size}>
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
  size = 'md',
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

      <Text style={looks.openLine}>{selectCase.openLine}</Text>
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

const looks = StyleSheet.create({
  openLine: {
    marginTop: design.actionGap,
    color: design.mutedForeground,
    fontSize: design.labelSize,
    textAlign: 'center',
  },
})
