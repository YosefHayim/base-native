import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor, within } from 'storybook/test'
import { buttonPlayground } from '@/components/buttons/button/playground'
import { switchPlayground } from '@/components/choices/switch/playground'
import { SwitchShowcase } from '@/components/choices/switch/showcase'
import { tagsInputPlayground } from '@/components/fields/tags-input/playground'
import { TagsInputShowcase } from '@/components/fields/tags-input/showcase'
import { dialogPlayground } from '@/components/overlays/dialog/playground'
import { DialogShowcase } from '@/components/overlays/dialog/showcase'
import copy from '@/components/overlays/dialog/words.json'
import en from '@/en.json'
import {
  StageWithSettings,
  showWithoutPhones,
} from '@/stories/steps/stage-with-settings'

const meta = {
  title: 'Playground',
  component: StageWithSettings,
} satisfies Meta<typeof StageWithSettings>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function changeThenReset({ canvas, userEvent }: PlayStep) {
  await showWithoutPhones()

  const label = canvas.getByRole('textbox', { name: 'label' })

  await userEvent.clear(label)
  await userEvent.type(label, 'Pay now')

  const changedButton = canvas.getByRole('button', { name: 'Pay now' })

  await expect(changedButton).toBeVisible()

  await userEvent.click(canvas.getByText(en.playgroundReset))

  await expect(label).toHaveValue(en.dialogSave)
  await waitFor(function showTheFirstButton() {
    expect(canvas.getByRole('button', { name: en.dialogSave })).toBeVisible()
  })
}

export const ChangeThenReset: Story = {
  args: { playground: buttonPlayground },
  play: changeThenReset,
}

async function seeTheChangeInTheCode({ canvas, userEvent }: PlayStep) {
  await showWithoutPhones()

  await userEvent.click(canvas.getByRole('button', { name: en.stageCode }))
  await expect(canvas.queryByTestId('changed-line')).toBeNull()

  await userEvent.type(canvas.getByRole('textbox', { name: 'label' }), '!')

  await expect(document.getElementById('stage-code')).toHaveTextContent(
    `${en.dialogSave}!`,
  )
  await expect(canvas.getAllByTestId('changed-line')).toHaveLength(1)
}

export const ChangeShowsInTheCode: Story = {
  args: { playground: buttonPlayground },
  play: seeTheChangeInTheCode,
}

async function addATagThenReset({ canvas, userEvent }: PlayStep) {
  await showWithoutPhones()

  const [tagField] = canvas.getAllByRole('textbox')

  if (tagField == null) {
    throw new Error('The field for a new tag is missing on the stage.')
  }

  await userEvent.type(tagField, 'zebra{Enter}')
  await waitFor(function showTheNewTag() {
    expect(canvas.getByText('zebra')).toBeVisible()
  })

  await userEvent.click(canvas.getByText(en.playgroundReset))
  await waitFor(function removeTheNewTag() {
    expect(canvas.queryByText('zebra')).toBeNull()
  })
}

export const UseTheControlThenReset: Story = {
  args: { playground: tagsInputPlayground, showcase: <TagsInputShowcase /> },
  play: addATagThenReset,
}

async function pressOnStageAndInPanel({ canvas, userEvent }: PlayStep) {
  await showWithoutPhones()

  const settings = canvas.getByRole('complementary')
  const [stageSwitch] = canvas.getAllByRole('switch')
  const [panelSwitch] = within(settings).getAllByRole('switch')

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
  args: { playground: switchPlayground, showcase: <SwitchShowcase /> },
  play: pressOnStageAndInPanel,
}

async function openAndCloseOnStage({ canvas, userEvent }: PlayStep) {
  await showWithoutPhones()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcase.publish }),
  )

  const dialog = await screen.findByRole('dialog')
  const publishButton = within(dialog).getByRole('button', {
    name: copy.showcase.publish,
  })

  await userEvent.click(publishButton)

  await waitFor(async function hideTheDialog() {
    await expect(screen.queryByRole('dialog')).toBeNull()
  })
}

export const DialogOpensOnStage: Story = {
  args: { playground: dialogPlayground, showcase: <DialogShowcase /> },
  play: openAndCloseOnStage,
}
