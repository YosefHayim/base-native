import { type ReactNode, useState } from 'react'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from 'touchmade/combobox'
import copy from '@/copy/combobox.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const FRUITS: readonly string[] = [copy.apple, copy.orange, copy.banana]
const CITRUS: readonly string[] = [copy.lemon, copy.lime]
const ALL_FRUITS: readonly string[] = [...FRUITS, ...CITRUS]

interface FruitComboboxProps {
  children: ReactNode
  onFruitChange: (picked: string | null) => void
  pickedFruit: string | null
}

interface ChosenChipProps {
  pickedFruit: string | null
}

interface ChipFieldsProps {
  alignOffset: number
  pickedFruit: string | null
}

function showFruit(fruit: string) {
  return (
    <ComboboxItem key={fruit} value={fruit}>
      {fruit}
    </ComboboxItem>
  )
}

function FruitCombobox({
  children,
  onFruitChange,
  pickedFruit,
}: FruitComboboxProps) {
  const isNothingPicked = pickedFruit == null

  if (isNothingPicked) {
    return (
      <Combobox entrance="none" onValueChange={onFruitChange}>
        {children}
      </Combobox>
    )
  }

  return (
    <Combobox entrance="none" value={pickedFruit} onValueChange={onFruitChange}>
      {children}
    </Combobox>
  )
}

function FilterFields() {
  return (
    <>
      <ComboboxTrigger>
        <ComboboxValue>{copy.placeholder}</ComboboxValue>
      </ComboboxTrigger>

      <ComboboxInput
        placeholder={copy.filterHint}
        showClear
        showTrigger={false}
      />

      <ComboboxContent>
        <ComboboxEmpty>{copy.empty}</ComboboxEmpty>

        <ComboboxList>
          <ComboboxGroup>
            <ComboboxLabel>{copy.groupLabel}</ComboboxLabel>
            <ComboboxCollection>{FRUITS.map(showFruit)}</ComboboxCollection>
          </ComboboxGroup>

          <ComboboxSeparator />

          <ComboboxGroup>
            <ComboboxLabel>{copy.citrusLabel}</ComboboxLabel>
            <ComboboxCollection>{CITRUS.map(showFruit)}</ComboboxCollection>
          </ComboboxGroup>
        </ComboboxList>
      </ComboboxContent>
    </>
  )
}

function ChosenChip({ pickedFruit }: ChosenChipProps) {
  const isNothingPicked = pickedFruit == null

  if (isNothingPicked) {
    return null
  }

  return <ComboboxChip>{pickedFruit}</ComboboxChip>
}

function ChipFields({ alignOffset, pickedFruit }: ChipFieldsProps) {
  return (
    <>
      <ComboboxChips>
        <ChosenChip pickedFruit={pickedFruit} />
        <ComboboxChipsInput placeholder={copy.chipsHint} />
      </ComboboxChips>

      <ComboboxContent alignOffset={alignOffset}>
        <ComboboxEmpty>{copy.empty}</ComboboxEmpty>
        <ComboboxList>{ALL_FRUITS.map(showFruit)}</ComboboxList>
      </ComboboxContent>
    </>
  )
}

function FruitFilter() {
  const [pickedFruit, setPickedFruit] = useState<string | null>(null)

  function handleFruitChange(picked: string | null) {
    setPickedFruit(picked)
  }

  return (
    <FruitCombobox onFruitChange={handleFruitChange} pickedFruit={pickedFruit}>
      <FilterFields />
    </FruitCombobox>
  )
}

function FruitChips() {
  const anchor = useComboboxAnchor()
  const [pickedFruit, setPickedFruit] = useState<string | null>(null)

  function handleFruitChange(picked: string | null) {
    setPickedFruit(picked)
  }

  return (
    <FruitCombobox onFruitChange={handleFruitChange} pickedFruit={pickedFruit}>
      <ChipFields alignOffset={anchor.current} pickedFruit={pickedFruit} />
    </FruitCombobox>
  )
}

export function ComboboxExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.filterApi} name={copy.filterName} span="half">
          <FruitFilter />
        </ExampleCase>

        <ExampleCase api={copy.chipsApi} name={copy.chipsName} span="half">
          <FruitChips />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
