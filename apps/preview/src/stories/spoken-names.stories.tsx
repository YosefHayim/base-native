import type { Meta, StoryObj } from '@storybook/react-native'
import { Checkbox } from 'base-native/checkbox'
import {
  Combobox,
  ComboboxChip,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from 'base-native/combobox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'base-native/dropdown-menu'
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from 'base-native/input-group'
import { InputOTP, InputOTPGroup, InputOTPSlot } from 'base-native/input-otp'
import { NativeSelect, NativeSelectOption } from 'base-native/native-select'
import { Popover, PopoverContent, PopoverTrigger } from 'base-native/popover'
import { RadioGroup, RadioGroupItem } from 'base-native/radio-group'
import { Sheet, SheetContent, SheetTrigger } from 'base-native/sheet'
import { Textarea } from 'base-native/textarea'
import { Toggle } from 'base-native/toggle'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { StyleSheet, View } from 'react-native'
import { expect, screen } from 'storybook/test'

const WORDS = {
  right: 'Right',
  today: 'Today',
  lemon: 'Lemon',
  archive: 'Archive',
  pickCity: 'Pick a city',
  oslo: 'Oslo',
  rome: 'Rome',
}

const looks = StyleSheet.create({
  column: {
    gap: 12,
    width: 320,
  },
  picture: {
    width: 16,
    height: 16,
  },
})

// Like an icon, it has no words of its own.
function Picture() {
  return <View style={looks.picture} />
}

function ControlsWithoutWords() {
  return (
    <View style={looks.column}>
      <Toggle label="Bold">
        <Picture />
      </Toggle>

      <ToggleGroup defaultValue="left" label="Text side" type="single">
        <ToggleGroupItem label="Left" value="left">
          <Picture />
        </ToggleGroupItem>
        <ToggleGroupItem value="right">{WORDS.right}</ToggleGroupItem>
      </ToggleGroup>

      <Checkbox label="Send an invoice">
        <Picture />
      </Checkbox>

      <RadioGroup label="Delivery">
        <RadioGroupItem value="today">{WORDS.today}</RadioGroupItem>
      </RadioGroup>

      <Textarea label="Your reply" />

      <InputGroup>
        <InputGroupInput label="Website" />
        <InputGroupButton label="Copy the address">
          <Picture />
        </InputGroupButton>
      </InputGroup>

      <InputOTP label="Code from the text message" maxLength={1}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
        </InputOTPGroup>
      </InputOTP>

      <NativeSelect defaultValue="lemon" label="Fruit">
        <NativeSelectOption value="lemon">{WORDS.lemon}</NativeSelectOption>
      </NativeSelect>

      <DropdownMenu>
        <DropdownMenuTrigger label="More choices">
          <Picture />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>{WORDS.archive}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Popover>
        <PopoverTrigger label="Help">
          <Picture />
        </PopoverTrigger>
        <PopoverContent>
          <Picture />
        </PopoverContent>
      </Popover>

      <Sheet>
        <SheetTrigger label="Order details">
          <Picture />
        </SheetTrigger>
        <SheetContent>
          <Picture />
        </SheetContent>
      </Sheet>
    </View>
  )
}

function CityChoice() {
  return (
    <View style={looks.column}>
      <Combobox>
        <ComboboxTrigger label="City">
          <ComboboxValue>{WORDS.pickCity}</ComboboxValue>
        </ComboboxTrigger>
        <ComboboxInput label="Search for a city" showClear />
        <ComboboxChip>{WORDS.oslo}</ComboboxChip>
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="Rome">{WORDS.rome}</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </View>
  )
}

const meta = {
  title: 'Spoken names',
  component: ControlsWithoutWords,
} satisfies Meta<typeof ControlsWithoutWords>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function findEachByName({ canvas }: PlayStep) {
  const names = [
    ['button', 'Bold'],
    ['group', 'Text side'],
    ['button', 'Left'],
    ['button', 'Right'],
    ['checkbox', 'Send an invoice'],
    ['radiogroup', 'Delivery'],
    ['textbox', 'Your reply'],
    ['textbox', 'Website'],
    ['button', 'Copy the address'],
    ['textbox', 'Code from the text message'],
    ['combobox', 'Fruit, Lemon'],
    ['button', 'More choices'],
    ['button', 'Help'],
    ['button', 'Order details'],
  ] as const

  for (const [role, name] of names) {
    await expect(canvas.getByRole(role, { name })).toBeInTheDocument()
  }
}

async function findCityByName({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('combobox', { name: 'Search for a city' }),
  ).toBeInTheDocument()

  await userEvent.click(canvas.getByRole('button', { name: 'City' }))
  await userEvent.click(await screen.findByText('Rome'))

  for (const name of ['City, Rome', 'Show choices', 'Clear', 'Remove, Oslo']) {
    await expect(canvas.getByRole('button', { name })).toBeInTheDocument()
  }
}

export const NamedWithoutWords: Story = { play: findEachByName }

export const ComboboxAndItsMarks: Story = {
  render: CityChoice,
  play: findCityByName,
}
