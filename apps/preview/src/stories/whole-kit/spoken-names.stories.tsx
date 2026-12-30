import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, screen } from 'storybook/test'
import { Checkbox } from 'touchmade/checkbox'
import { ColorPicker, ColorPickerReadout } from 'touchmade/color-picker'
import {
  Combobox,
  ComboboxChip,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from 'touchmade/combobox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'touchmade/dropdown-menu'
import { Field, FieldLabel } from 'touchmade/field'
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from 'touchmade/input-group'
import { InputOTP, InputOTPGroup, InputOTPSlot } from 'touchmade/input-otp'
import { Label } from 'touchmade/label'
import { NativeSelect, NativeSelectOption } from 'touchmade/native-select'
import { Popover, PopoverContent, PopoverTrigger } from 'touchmade/popover'
import { RadioGroup, RadioGroupItem } from 'touchmade/radio-group'
import { Sheet, SheetContent, SheetTrigger } from 'touchmade/sheet'
import { Switch } from 'touchmade/switch'
import { TextField } from 'touchmade/text-field'
import { Textarea } from 'touchmade/textarea'
import { Toggle } from 'touchmade/toggle'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

const WORDS = {
  right: 'Right',
  today: 'Today',
  lemon: 'Lemon',
  archive: 'Archive',
  pickCity: 'Pick a city',
  oslo: 'Oslo',
  rome: 'Rome',
  news: 'News by email',
  terms: 'I accept the terms',
  days: 'Days you work',
  monday: 'Monday',
  nickname: 'Nickname',
}

const RUST = {
  name: 'Rust',
  hex: '#b4532a',
  red: 180,
  green: 83,
  blue: 42,
  hue: 18,
  saturation: 62,
  lightness: 44,
  alpha: 1,
}

const styles = StyleSheet.create({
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
  return <View style={styles.picture} />
}

function ControlsWithoutWords() {
  return (
    <View style={styles.column}>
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
    <View style={styles.column}>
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

function LabelledSettings() {
  const [hasNews, setHasNews] = useState(false)

  return (
    <View style={styles.column}>
      <Label htmlFor="news">{WORDS.news}</Label>
      <Switch checked={hasNews} id="news" onCheckedChange={setHasNews} />

      <Label htmlFor="terms">{WORDS.terms}</Label>
      <Checkbox id="terms" />
    </View>
  )
}

function ignoreSwitching() {}

function LabelledByItsField() {
  return (
    <View style={styles.column}>
      <Field orientation="horizontal">
        <Checkbox />
        <FieldLabel>{WORDS.terms}</FieldLabel>
      </Field>

      <Field>
        <FieldLabel>{WORDS.days}</FieldLabel>
        <Checkbox label={WORDS.monday} />
      </Field>

      <Field orientation="horizontal">
        <FieldLabel>{WORDS.news}</FieldLabel>
        <Switch checked={false} onCheckedChange={ignoreSwitching} />
      </Field>
    </View>
  )
}

function AccentColor() {
  return (
    <ColorPicker defaultValue={RUST.name} swatches={[RUST]}>
      <ColorPickerReadout label="Color" />
    </ColorPicker>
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

async function hearWhichColor({ canvas }: PlayStep) {
  await expect(canvas.getByLabelText('Color, #B4532A')).toBeVisible()
}

async function findEachByItsVisibleLabel({ canvas }: PlayStep) {
  const news = canvas.getByRole('switch', { name: WORDS.news })
  const terms = canvas.getByRole('checkbox', { name: WORDS.terms })

  await expect(news).toBeInTheDocument()
  await expect(terms).toBeInTheDocument()
}

export const ALabelNamesItsSwitchAndCheckbox: Story = {
  render: LabelledSettings,
  play: findEachByItsVisibleLabel,
}

async function findEachByItsField({ canvas }: PlayStep) {
  const terms = await canvas.findByRole('checkbox', { name: WORDS.terms })
  const monday = canvas.getByRole('checkbox', { name: WORDS.monday })

  await expect(terms).toBeInTheDocument()
  await expect(monday).toBeInTheDocument()

  const news = canvas.getByRole('switch', { name: WORDS.news })

  await expect(news).toBeInTheDocument()
}

export const AFieldNamesItsCheckboxWithoutAnId: Story = {
  render: LabelledByItsField,
  play: findEachByItsField,
}

function ignoreTyping() {}

function TextFieldInItsField() {
  return (
    <View style={styles.column}>
      <Field>
        <FieldLabel>{WORDS.nickname}</FieldLabel>
        <TextField value="" placeholder="" onChangeText={ignoreTyping} />
      </Field>
    </View>
  )
}

async function findTextFieldByItsField({ canvas }: PlayStep) {
  const nickname = await canvas.findByRole('textbox', { name: WORDS.nickname })

  await expect(nickname).toBeInTheDocument()
}

export const AFieldNamesItsTextFieldWithoutAnId: Story = {
  render: TextFieldInItsField,
  play: findTextFieldByItsField,
}

export const NamedWithoutWords: Story = { play: findEachByName }

export const TheColorIsSaidWithItsCaption: Story = {
  render: AccentColor,
  play: hearWhichColor,
}

export const ComboboxAndItsMarks: Story = {
  render: CityChoice,
  play: findCityByName,
}
