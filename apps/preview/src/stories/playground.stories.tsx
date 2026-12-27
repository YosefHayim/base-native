import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor, within } from 'storybook/test'

import copy from '@/copy/dialog.json'
import { PlaygroundSection } from '@/docs/playground-section/playground-section'
import { buttonPlayground } from '@/docs/playgrounds/button'
import { dialogPlayground } from '@/docs/playgrounds/dialog'
import { switchPlayground } from '@/docs/playgrounds/switch'
import { tagsInputPlayground } from '@/docs/playgrounds/tags-input'

import en from '../en.json'

const meta = {
  title: 'Playground',
  component: PlaygroundSection,
} satisfies Meta<typeof PlaygroundSection>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function changeThenReset({ canvas, userEvent }: PlayStep) {
  const label = canvas.getByRole('textbox', { name: 'label' })

  await userEvent.clear(label)
  await userEvent.type(label, 'Pay now')

  const changedButton = canvas.getByRole('button', { name: 'Pay now' })

  await expect(changedButton).toBeVisible()

  await userEvent.click(canvas.getByText(en.playgroundReset))

  await expect(label).toHaveValue(en.dialogSave)
  await expect(
    canvas.getByRole('button', { name: en.dialogSave }),
  ).toBeVisible()
}

export const ChangeThenReset: Story = {
  args: { playground: buttonPlayground },
  play: changeThenReset,
}

async function addATagThenReset({ canvas, userEvent }: PlayStep) {
  const [tagField] = canvas.getAllByRole('textbox')

  if (tagField == null) {
    throw new Error('The field for a new tag is missing on the stage.')
  }

  await userEvent.type(tagField, 'zebra{Enter}')
  await expect(canvas.getByText('zebra')).toBeVisible()

  await userEvent.click(canvas.getByText(en.playgroundReset))
  await expect(canvas.queryByText('zebra')).toBeNull()
}

export const UseTheControlThenReset: Story = {
  args: { playground: tagsInputPlayground },
  play: addATagThenReset,
}

async function pressOnStageAndInPanel({ canvas, userEvent }: PlayStep) {
  const [stageSwitch, panelSwitch] = canvas.getAllByRole('switch')

  if (stageSwitch == null || panelSwitch == null) {
    throw new Error('The switch is missing on the stage or in the panel.')
  }

  await expect(stageSwitch).toBeChecked()
  await expect(panelSwitch).toBeChecked()

  await userEvent.click(stageSwitch)
  await expect(stageSwitch).not.toBeChecked()
  await expect(panelSwitch).not.toBeChecked()

  await userEvent.click(panelSwitch)
  await expect(stageSwitch).toBeChecked()
}

export const StageAndPanelStayInStep: Story = {
  args: { playground: switchPlayground },
  play: pressOnStageAndInPanel,
}

async function openAndCloseOnStage({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.open }))

  const dialog = await screen.findByRole('dialog')
  const shareButton = within(dialog).getByRole('button', { name: copy.save })

  await userEvent.click(shareButton)

  await waitFor(async function hideTheDialog() {
    await expect(screen.queryByRole('dialog')).toBeNull()
  })
}

export const DialogOpensOnStage: Story = {
  args: { playground: dialogPlayground },
  play: openAndCloseOnStage,
}
