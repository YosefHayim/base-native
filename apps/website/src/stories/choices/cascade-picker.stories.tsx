import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet } from 'react-native'
import { expect, fn } from 'storybook/test'
import { CascadePicker } from 'touchmade/cascade-picker'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/cascade-picker.json'
import { CascadePickerShowcase } from '@/examples/choices/cascade-picker-showcase'

const meta = {
  title: 'Cascade picker',
  component: CascadePickerShowcase,
} satisfies Meta<typeof CascadePickerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function chooseStepByStep({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: /Porto/ }))
  await userEvent.click(canvas.getByRole('radio', { name: /Matosinhos/ }))
  await userEvent.click(canvas.getByRole('radio', { name: /Leça/ }))

  await expect(canvas.getByRole('status')).toHaveTextContent('4,60 €')
}

async function jumpBySearch({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText(copy.searchLabel)

  await userEvent.type(field, 'belem')
  await userEvent.click(canvas.getByRole('radio', { name: /Belém/ }))

  await expect(canvas.getByRole('status')).toHaveTextContent('4,20 €')
  await expect(
    canvas.getByRole('button', { name: 'Lisbon' }),
  ).toBeInTheDocument()
}

async function walkByArrows({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByLabelText(copy.searchLabel))
  await userEvent.keyboard('{ArrowDown}')
  await expect(canvas.getByRole('radio', { name: 'Lisboa' })).toHaveFocus()

  await userEvent.keyboard('{ArrowDown}')
  await expect(canvas.getByRole('radio', { name: 'Porto' })).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}{ArrowDown}')
  await expect(canvas.getByRole('radio', { name: 'Matosinhos' })).toHaveFocus()

  await userEvent.keyboard('{ArrowLeft}')
  await expect(canvas.getByRole('radio', { name: 'Porto' })).toHaveFocus()
}

function renderRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <CascadePickerShowcase />
    </DirectionProvider>
  )
}

async function walkRightToLeft({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByLabelText(copy.searchLabel))
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowLeft}{ArrowDown}')
  await expect(canvas.getByRole('radio', { name: 'Matosinhos' })).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByRole('radio', { name: 'Porto' })).toHaveFocus()
}

export const RightToLeft: Story = {
  render: renderRightToLeft,
  play: walkRightToLeft,
}

const loadLater = fn()

// Too narrow for two steps side by side, so the retry button never moves.
const narrowLooks = StyleSheet.create({
  picker: { width: 300 },
})

function renderLoadingPicker() {
  return (
    <CascadePicker
      onLoadChildren={loadLater}
      options={[{ id: 'porto', label: 'Porto', hasChildren: true }]}
      style={narrowLooks.picker}
    />
  )
}

async function loadAgainAfterAFailure({ canvas, userEvent }: PlayStep) {
  loadLater.mockReset()
  loadLater.mockRejectedValueOnce(new Error('No connection'))
  loadLater.mockResolvedValueOnce([{ id: 'foz', label: 'Foz do Douro' }])

  await userEvent.click(canvas.getByRole('radio', { name: 'Porto' }))
  await userEvent.click(
    await canvas.findByRole('button', { name: 'Try again' }),
  )
  await expect(
    await canvas.findByRole('radio', { name: 'Foz do Douro' }),
  ).toBeInTheDocument()
}

export const ByArrowKeys: Story = {
  play: walkByArrows,
}

export const LoadingAgainAfterAFailure: Story = {
  render: renderLoadingPicker,
  play: loadAgainAfterAFailure,
}

export const StepByStep: Story = {
  play: chooseStepByStep,
}

export const SearchJumpsToAnyLevel: Story = {
  play: jumpBySearch,
}
