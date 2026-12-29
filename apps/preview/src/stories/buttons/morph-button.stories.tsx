import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/morph-button.json'
import { MorphButtonExamples } from '@/examples/buttons/morph-button-examples'
import { MorphButtonShowcase } from '@/examples/buttons/morph-button-showcase'

const words = copy.showcase

const meta = {
  title: 'Morph button',
  component: MorphButtonShowcase,
} satisfies Meta<typeof MorphButtonShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readThings(canvas: PlayStep['canvas']) {
  return canvas.getAllByRole('checkbox').map(function readName(box) {
    return box.getAttribute('aria-label')
  })
}

async function sortFromTheMenu({ canvas, userEvent }: PlayStep) {
  const options = canvas.getByRole('button', { name: words.options })

  await userEvent.click(options)
  await userEvent.click(
    await screen.findByRole('menuitem', { name: words.sort }),
  )

  await waitFor(function sorts() {
    expect(readThings(canvas)).toEqual([
      'Passport',
      'Phone charger',
      'Reading glasses',
      'Walking shoes',
    ])
  })
  await waitFor(function becomesAButtonAgain() {
    expect(screen.queryByRole('menuitem')).toBeNull()
    expect(options).toHaveFocus()
  })
}

async function addAThing({ canvas, userEvent }: PlayStep) {
  const add = canvas.getByRole('button', { name: words.add })

  await userEvent.click(add)

  const field = await screen.findByRole('textbox', { name: words.addField })
  const confirm = screen.getByRole('button', { name: words.addConfirm })

  await expect(confirm).toBeDisabled()
  await userEvent.click(field)
  await userEvent.keyboard('Sun hat')
  await userEvent.click(confirm)

  await expect(
    await canvas.findByRole('checkbox', { name: 'Sun hat' }),
  ).toBeInTheDocument()
  await waitFor(function goesBack() {
    expect(screen.queryByRole('textbox')).toBeNull()
  })
}

async function thinkAgainThenEmpty({ canvas, userEvent }: PlayStep) {
  const clear = canvas.getByRole('button', { name: words.clear })

  await userEvent.click(clear)
  await screen.findByRole('button', { name: words.clearConfirm })
  await userEvent.keyboard('{Escape}')
  await waitFor(function givesTheFocusBack() {
    expect(clear).toHaveFocus()
  })
  await expect(readThings(canvas)).toHaveLength(4)

  await userEvent.click(clear)
  await userEvent.click(
    await screen.findByRole('button', { name: words.clearConfirm }),
  )
  await expect(await canvas.findByText(words.empty)).toBeInTheDocument()
}

export const Showcase: Story = {}

export const Menu: Story = { play: sortFromTheMenu }

export const SmallForm: Story = { play: addAThing }

export const Question: Story = { play: thinkAgainThenEmpty }

export const Examples: Story = {
  render: function renderExamples() {
    return <MorphButtonExamples />
  },
}
