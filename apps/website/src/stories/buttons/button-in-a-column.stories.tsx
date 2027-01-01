import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'
import { Button } from 'touchmade/button'
import { ConfirmButton } from 'touchmade/confirm-button'
import { CountButton } from 'touchmade/count-button'
import { Icon } from 'touchmade/icon'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'

import copy from '@/copy/button.json'
import { wait } from '@/stories/steps/wait'

// A column stretches what stands in it, and an icon button keeps its size.
const COLUMN_WIDTH = 240
const ICON_BUTTON_WIDTH = 36
const AFTER_A_DOUBLE_PRESS = 500
const WHOLE_WIDTH = 'whole-width'

function ButtonsInAColumn() {
  const [status, setStatus] = useState<ButtonStatus>('idle')
  const icon = <Icon height={16} name="delete" width={16} />

  function work() {
    setStatus('loading')
  }

  return (
    <View style={styles.column}>
      <CountButton
        count={3}
        entrance="none"
        icon={icon}
        label={copy.inboxLabel}
        size="icon"
        variant="outline"
      />
      <ConfirmButton
        entrance="none"
        icon={icon}
        label={copy.deleteLabel}
        onPress={work}
        question={copy.deleteQuestion}
        size="icon"
        status={status}
        variant="outline"
        words={{ yes: copy.deleteYes, no: copy.deleteNo }}
      />
      <Button
        disabled
        entrance="none"
        icon={icon}
        label={copy.shareLabel}
        size="icon"
      />
      <StatusButton
        disabled
        entrance="none"
        label={copy.payLabel}
        status="loading"
      />
    </View>
  )
}

const meta = {
  title: 'Button in a column',
  component: ButtonsInAColumn,
} satisfies Meta<typeof ButtonsInAColumn>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function findsTheCountAtTheIcon({ canvas }: PlayStep) {
  const inbox = canvas.getByRole('button', { name: 'Inbox, 3 unread' })
  const count = canvas.getByText('3')
  const inboxPlace = inbox.getBoundingClientRect()

  await expect(inboxPlace.width).toBe(ICON_BUTTON_WIDTH)
  await expect(count.getBoundingClientRect().left).toBeLessThan(
    inboxPlace.right,
  )
}

export const CountStaysAtTheIcon: Story = { play: findsTheCountAtTheIcon }

async function opensAtTheIcon({ canvas, userEvent }: PlayStep) {
  const bin = canvas.getByRole('button', { name: copy.deleteLabel })
  const { left } = bin.getBoundingClientRect()

  await userEvent.click(bin)

  const yes = await canvas.findByRole('button', { name: copy.deleteYes })
  const no = await canvas.findByRole('button', { name: copy.deleteNo })

  // As wide as their words, and not as the column.
  await expect(yes.getBoundingClientRect().left).toBe(left)
  await expect(no.getBoundingClientRect().right).toBeLessThan(
    left + COLUMN_WIDTH - 40,
  )

  await wait(AFTER_A_DOUBLE_PRESS)
  await userEvent.click(yes)

  // The answers are still joining, and a screen reader hears it already.
  await expect(bin).toHaveAttribute('aria-busy', 'true')
}

export const QuestionOpensAtTheIcon: Story = { play: opensAtTheIcon }

async function onlyPalesTheIcon({ canvas }: PlayStep) {
  const share = canvas.getByRole('button', { name: copy.shareLabel })

  await expect(Number(getComputedStyle(share).opacity)).toBeLessThan(1)
}

export const DisabledIconOnlyGetsPaler: Story = { play: onlyPalesTheIcon }

async function saysThatItWorks({ canvas }: PlayStep) {
  const pay = canvas.getByRole('button', { name: copy.payLabel })

  await expect(pay).toHaveAttribute('aria-disabled', 'true')
  await expect(pay).toHaveAttribute('aria-busy', 'true')
}

export const DisabledButtonStillSaysThatItWorks: Story = {
  play: saysThatItWorks,
}

function showAReasonOverTheNextPart() {
  return (
    <View style={styles.wholeWidth} testID={WHOLE_WIDTH}>
      <ConfirmButton
        entrance="none"
        failedReason={copy.deleteFailedReason}
        label={copy.deleteLabel}
        question={copy.deleteQuestion}
        status="failed"
      />
      <View style={styles.nextPart} />
    </View>
  )
}

// There is no room beside the button, so its reason lies over the next part.
async function liesOnTop({ canvas }: PlayStep) {
  const [button, nextPart] = canvas.getByTestId(WHOLE_WIDTH).children

  if (button == null || nextPart == null) {
    throw new Error('A part is missing')
  }

  const { zIndex } = getComputedStyle(button)

  await expect(Number(zIndex)).toBeGreaterThan(
    Number(getComputedStyle(nextPart).zIndex),
  )
}

export const ReasonIsNotCoveredByTheNextPart: Story = {
  render: showAReasonOverTheNextPart,
  play: liesOnTop,
}

const styles = StyleSheet.create({
  column: {
    width: COLUMN_WIDTH,
    gap: 40,
  },
  wholeWidth: {
    width: '100%',
  },
  nextPart: {
    height: 120,
  },
})
