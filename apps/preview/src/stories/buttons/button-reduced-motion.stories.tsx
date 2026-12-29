import type { Meta, StoryObj } from '@storybook/react-native'
import { AccessibilityInfo, View } from 'react-native'
import { expect, fn, spyOn } from 'storybook/test'
import { ConfirmButton } from 'touchmade/confirm-button'
import { StatusButton } from 'touchmade/status-button'

import copy from '@/copy/button.json'
import { wait } from '@/stories/steps/wait'

const SETTING_ARRIVES_WITHIN = 100
const recordPress = fn()

const meta = {
  title: 'Button with reduced motion',
  component: CalmButtons,
  // The controls ask the phone only once, so this story has a file of its own.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof CalmButtons>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function CalmButtons() {
  return (
    <View>
      <StatusButton entrance="none" label={copy.payLabel} status="loading" />
      <ConfirmButton
        entrance="none"
        label={copy.deleteLabel}
        onPress={recordPress}
        question={copy.deleteQuestion}
        words={{ yes: copy.deleteYes, no: copy.deleteNo }}
      />
      <StatusButton entrance="none" label={copy.shareLabel} />
    </View>
  )
}

// A moving body would take the place of the plate, and draw together.
async function keepsItsPlate({ canvas }: PlayStep) {
  await wait(SETTING_ARRIVES_WITHIN)
  await expect(canvas.getByRole('button', { name: copy.payLabel })).toHaveStyle(
    { backgroundColor: 'rgb(0, 0, 0)' },
  )
}

export const WorkingButtonKeepsItsPlate: Story = { play: keepsItsPlate }

async function askAndAnswer({ canvas, userEvent }: PlayStep) {
  await wait(SETTING_ARRIVES_WITHIN)
  await userEvent.click(canvas.getByRole('button', { name: copy.deleteLabel }))
  await expect(recordPress).not.toHaveBeenCalled()
  await canvas.findByRole('button', { name: copy.deleteNo })

  await wait(500)
  await userEvent.click(canvas.getByRole('button', { name: copy.deleteYes }))
  await expect(recordPress).toHaveBeenCalledTimes(1)
}

export const StillAsksFirst: Story = { play: askAndAnswer }

// A ring that nobody sees would turn on every quiet button of a page.
async function drawsNoRing({ canvas }: PlayStep) {
  await wait(SETTING_ARRIVES_WITHIN)

  const quietButton = canvas.getByRole('button', { name: copy.shareLabel })

  await expect(quietButton.querySelector('svg')).toBeNull()
}

export const QuietButtonHasNoRing: Story = { play: drawsNoRing }
