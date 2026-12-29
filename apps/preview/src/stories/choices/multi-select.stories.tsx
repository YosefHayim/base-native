import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { MultiSelect } from 'touchmade/multi-select'

import copy from '@/copy/multi-select.json'
import { MultiSelectShowcase } from '@/examples/choices/multi-select-showcase'

const meta = {
  title: 'Multi select',
  component: MultiSelectShowcase,
} satisfies Meta<typeof MultiSelectShowcase>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function PeoplePicker() {
  return (
    <MultiSelect
      defaultValue={['jonas']}
      label={copy.peopleLabel}
      options={copy.people}
    />
  )
}

async function chooseUntilTheLimit({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.toppingsLabel }),
  )
  await userEvent.click(screen.getByRole('checkbox', { name: 'Rocket' }))

  await expect(screen.getByRole('checkbox', { name: 'Rocket' })).toBeChecked()

  const gruyere = screen.getByRole('checkbox', { name: 'Gruyère' })

  await expect(gruyere).toHaveAttribute('aria-disabled', 'true')

  await userEvent.click(screen.getByRole('checkbox', { name: 'Basil' }))

  await expect(gruyere).not.toHaveAttribute('aria-disabled', 'true')
}

async function chooseWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  // The picture of the story before can still shrink, and the pretended Tab
  // would stop in it.
  await waitFor(function expectNoPicture() {
    expect(document.querySelector('[inert]')).toBeNull()
  })

  await userEvent.tab()
  await userEvent.keyboard('{ArrowDown}')
  await userEvent.keyboard('theo{Enter}')

  await expect(
    screen.getByRole('checkbox', { name: 'Théo Marchand' }),
  ).toBeChecked()

  await userEvent.keyboard('{ArrowDown} ')

  await expect(
    screen.getByRole('checkbox', { name: 'Inês Carvalho' }),
  ).toBeChecked()

  await userEvent.keyboard('{Escape}')

  await expect(screen.queryByRole('checkbox')).toBeNull()
  await expect(
    canvas.getByRole('button', { name: copy.peopleLabel }),
  ).toHaveFocus()
}

async function chooseOnlyWhatWasFound({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.peopleLabel }))
  await userEvent.type(screen.getByRole('textbox'), 'ma')
  await userEvent.click(screen.getByRole('button', { name: 'Select all' }))
  await userEvent.clear(screen.getByRole('textbox'))

  await expect(
    screen.getByRole('checkbox', { name: 'Priya Raman' }),
  ).toBeChecked()
  await expect(
    screen.getByRole('checkbox', { name: 'Yuki Tanabe' }),
  ).not.toBeChecked()
}

export const TheLimitHoldsTheOthersBack: Story = { play: chooseUntilTheLimit }

export const TheKeyboardDoesIt: Story = {
  play: chooseWithTheKeyboard,
  render: PeoplePicker,
}

export const SelectAllTakesWhatWasFound: Story = {
  play: chooseOnlyWhatWasFound,
  render: PeoplePicker,
}
