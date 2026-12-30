import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { Button, type ButtonProps } from 'touchmade/button'
import { ConfirmButton } from 'touchmade/confirm-button'
import { CountButton } from 'touchmade/count-button'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'

import copy from '@/copy/button.json'
import en from '@/en.json'
import { wait } from '@/stories/steps/wait'

const classicDesign = createDesign({ motion: { selection: 'classic' } })

const recordPress = fn()
const recordStatus = fn()

const TURN_BACK_TIME = { timeout: 4000 }

const styles = StyleSheet.create({
  start: {
    alignItems: 'flex-start',
  },
  tightCard: {
    width: 200,
    paddingTop: 48,
    paddingHorizontal: 12,
    paddingBottom: 8,
    overflow: 'hidden',
  },
  tilted: {
    transform: [{ rotate: '-3deg' }],
  },
})

function ignorePress() {}

const meta = {
  title: 'Button',
  component: Button,
  args: {
    label: en.buttonPrimary,
    onPress: ignorePress,
  },
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressPrimary({ args, canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: en.buttonPrimary })

  await userEvent.click(button)

  const press = args.onPress
  const isMissing = press == null

  if (isMissing) {
    throw new Error('press missing')
  }

  await expect(press).toHaveBeenCalled()
}

export const Primary: Story = {
  args: {
    onPress: recordPress,
  },
  play: pressPrimary,
}

export const Destructive: Story = {
  args: {
    label: en.buttonDestructive,
    variant: 'destructive',
  },
}

export const Outline: Story = {
  args: {
    label: en.buttonOutline,
    variant: 'outline',
  },
}

export const Secondary: Story = {
  args: {
    label: en.buttonSecondary,
    variant: 'secondary',
  },
}

export const Ghost: Story = {
  args: {
    label: en.buttonGhost,
    variant: 'ghost',
  },
}

export const Link: Story = {
  args: {
    label: en.buttonLinkLook,
    variant: 'link',
  },
}

export const Disabled: Story = {
  args: {
    label: en.buttonDisabled,
    disabled: true,
  },
}

export const ExtraSmall: Story = {
  args: {
    label: en.buttonExtraSmall,
    size: 'xs',
  },
}

export const Large: Story = {
  args: {
    label: en.buttonLarge,
    size: 'lg',
  },
}

export const Icon: Story = {
  args: {
    label: en.buttonIconMark,
    size: 'icon',
  },
}

async function pressWhileItWorks({ args, canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: copy.payLabel })

  await expect(button).toHaveAttribute('aria-busy', 'true')
  await userEvent.click(button)
  await userEvent.click(button)
  await expect(args.onPress).not.toHaveBeenCalled()
}

export const WorkingButtonCannotBePressed: Story = {
  args: { onPress: recordPress },
  render: function workOnThePayment() {
    return (
      <StatusButton
        label={copy.payLabel}
        onPress={recordPress}
        status="loading"
      />
    )
  },
  play: pressWhileItWorks,
}

async function pressDoneButton({ args, canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', {
    name: `${copy.payDone}, ${copy.payLabel}`,
  })

  // Once for a screen reader, and once beside the check.
  await expect(await canvas.findAllByText(copy.payDone)).toHaveLength(2)
  await userEvent.click(button)
  await expect(args.onPress).not.toHaveBeenCalled()

  await waitFor(async function turnedBack() {
    await expect(canvas.queryByText(copy.payDone)).toBeNull()
  }, TURN_BACK_TIME)

  await expect(recordStatus).toHaveBeenCalledWith('idle')
  await userEvent.click(button)
  await expect(args.onPress).toHaveBeenCalledTimes(1)
}

export const DoneButtonTurnsBackByItself: Story = {
  args: { onPress: recordPress },
  render: function finishThePayment() {
    return (
      <StatusButton
        label={copy.payLabel}
        onPress={recordPress}
        onStatusChange={recordStatus}
        status="done"
        words={{ finished: copy.payDone }}
      />
    )
  },
  play: pressDoneButton,
}

async function pressFailedButton({ args, canvas, userEvent }: PlayStep) {
  await expect(await canvas.findByText(copy.sendFailed)).toBeInTheDocument()
  await userEvent.click(
    canvas.getByRole('button', { name: `Try again, ${copy.sendLabel}` }),
  )
  await expect(args.onPress).toHaveBeenCalledTimes(1)
}

export const FailedButtonCanBePressedAtOnce: Story = {
  args: { onPress: recordPress },
  render: function failToSend() {
    return (
      <StatusButton
        label={copy.sendLabel}
        onPress={recordPress}
        status="failed"
        words={{ failed: copy.sendFailed }}
      />
    )
  },
  play: pressFailedButton,
}

async function waitPastADoublePress() {
  await wait(500)
}

async function confirmDeletion({ args, canvas, userEvent }: PlayStep) {
  await userEvent.dblClick(
    canvas.getByRole('button', { name: copy.deleteLabel }),
  )
  await expect(args.onPress).not.toHaveBeenCalled()

  const answer = await canvas.findByRole('button', { name: copy.deleteYes })

  await canvas.findByRole('button', { name: copy.deleteNo })
  await waitPastADoublePress()
  await userEvent.click(answer)
  await expect(args.onPress).toHaveBeenCalledTimes(1)
}

const DELETE_WORDS = { yes: copy.deleteYes, no: copy.deleteNo }

function askToDelete() {
  return (
    <ConfirmButton
      label={copy.deleteLabel}
      onPress={recordPress}
      question={copy.deleteQuestion}
      words={DELETE_WORDS}
    />
  )
}

export const AsksOnceMoreBeforeItDeletes: Story = {
  args: { onPress: recordPress },
  render: askToDelete,
  play: confirmDeletion,
}

function askInAClassicApp() {
  return (
    <DesignProvider design={classicDesign}>
      <ConfirmButton
        label={copy.deleteLabel}
        onPress={recordPress}
        question={copy.deleteQuestion}
        words={DELETE_WORDS}
      />
    </DesignProvider>
  )
}

export const AsksInAClassicAppToo: Story = {
  args: { onPress: recordPress },
  render: askInAClassicApp,
  play: confirmDeletion,
}

function workInAClassicApp() {
  return (
    <DesignProvider design={classicDesign}>
      <StatusButton entrance="none" label={copy.payLabel} status="loading" />
    </DesignProvider>
  )
}

async function keepsItsPlate({ canvas }: PlayStep) {
  await expect(canvas.getByRole('button')).toHaveStyle({
    backgroundColor: 'rgb(0, 0, 0)',
  })
}

export const ClassicButtonKeepsItsPlateWhileItWorks: Story = {
  render: workInAClassicApp,
  play: keepsItsPlate,
}

function askFromRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <View style={styles.start}>
        <ConfirmButton
          label={copy.deleteLabel}
          question={copy.deleteQuestion}
          words={DELETE_WORDS}
        />
      </View>
    </DirectionProvider>
  )
}

async function splitTowardsTheLeft({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.deleteLabel }))

  const yes = await canvas.findByRole('button', { name: copy.deleteYes })
  const no = await canvas.findByRole('button', { name: copy.deleteNo })

  await expect(no.getBoundingClientRect().right).toBeLessThan(
    yes.getBoundingClientRect().right,
  )
  await expect(no.getBoundingClientRect().left).toBeLessThan(
    yes.getBoundingClientRect().left,
  )
}

async function pressBetweenTheChoices({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.deleteLabel }))

  const no = await canvas.findByRole('button', { name: copy.deleteNo })
  const { left, top, height } = no.getBoundingClientRect()
  const between = document.elementFromPoint(left - 4, top + height / 2)

  await waitPastADoublePress()

  if (between == null) {
    throw new Error('Nothing lies between the two choices')
  }

  await userEvent.click(between)
  await expect(args.onPress).not.toHaveBeenCalled()
}

export const GapBetweenTheChoicesDeletesNothing: Story = {
  args: { onPress: recordPress },
  render: askToDelete,
  play: pressBetweenTheChoices,
}

export const SplitsFromRightToLeft: Story = {
  render: askFromRightToLeft,
  play: splitTowardsTheLeft,
}

async function keepPhoto({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.deleteLabel }))
  await userEvent.click(
    await canvas.findByRole('button', { name: copy.deleteNo }),
  )

  await expect(args.onPress).not.toHaveBeenCalled()
  await expect(
    canvas.getByRole('button', { name: copy.deleteLabel }),
  ).toHaveFocus()
  await expect(canvas.queryByRole('button', { name: copy.deleteNo })).toBeNull()
}

export const KeepsEverythingAfterNo: Story = {
  args: { onPress: recordPress },
  render: askToDelete,
  play: keepPhoto,
}

async function leaveWithEscape({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.deleteLabel }))
  await canvas.findByRole('button', { name: copy.deleteNo })
  await userEvent.keyboard('{Escape}')

  await expect(canvas.queryByRole('button', { name: copy.deleteNo })).toBeNull()
  await expect(args.onPress).not.toHaveBeenCalled()
}

export const EscapeTakesTheQuestionBack: Story = {
  args: { onPress: recordPress },
  render: askToDelete,
  play: leaveWithEscape,
}

function showInATightCard() {
  return (
    <View style={styles.tightCard} testID="card">
      <StatusButton
        disabled
        disabledReason={copy.lockedReason}
        entrance="none"
        label={copy.shareLabel}
      />
    </View>
  )
}

async function readReasonInTheCard({ canvas, userEvent }: PlayStep) {
  const card = canvas.getByTestId('card').getBoundingClientRect()

  await userEvent.click(canvas.getByRole('button', { name: copy.shareLabel }))
  await waitFor(function showsTheWholeReason() {
    const reasons = canvas.getAllByText(copy.lockedReason)
    const frames = reasons.map(function readFrame(reason) {
      return reason.getBoundingClientRect()
    })

    return expect(
      frames.some(function isInTheCard({ top, bottom, height }) {
        return height > 10 && top >= card.top && bottom <= card.bottom
      }),
    ).toBe(true)
  })
}

export const CardDoesNotCutOffTheReason: Story = {
  render: showInATightCard,
  play: readReasonInTheCard,
}

// A screen reader hears the same words from a place that nobody can see.
function findSeenWords(canvas: PlayStep['canvas'], words: string) {
  return canvas.queryAllByText(words).filter(function isSeen(element) {
    const isLargeEnough = element.getBoundingClientRect().height > 10
    let seenShare = 1
    let parent: Element | null = element

    while (parent != null) {
      seenShare *= Number(getComputedStyle(parent).opacity)
      parent = parent.parentElement
    }

    return isLargeEnough && seenShare > 0.9
  })
}

async function askWhyItIsLocked({ args, canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: copy.shareLabel })

  await expect(button).toHaveAttribute('aria-disabled', 'true')
  await expect(findSeenWords(canvas, copy.lockedReason)).toHaveLength(0)
  await userEvent.click(button)
  await expect(args.onPress).not.toHaveBeenCalled()
  await waitFor(async function showsTheReason() {
    await expect(findSeenWords(canvas, copy.lockedReason)).toHaveLength(1)
  })
}

// Round corners would leave the edge of a covered letter beside the reason.
async function coverTheWordsUnderTheReason({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.shareLabel }))
  await waitFor(async function coversUpToTheCorners() {
    const [reason] = findSeenWords(canvas, copy.lockedReason)
    const paper = reason?.parentElement

    if (paper == null) {
      throw new Error('The reason is not there yet')
    }

    await expect(getComputedStyle(paper).borderRadius).toBe('0px')
  })
}

export const ReasonCoversTheWordsUnderItWhole: Story = {
  render: showInATightCard,
  play: coverTheWordsUnderTheReason,
}

export const DisabledButtonSaysWhy: Story = {
  args: { onPress: recordPress },
  render: function lockTheButton() {
    return (
      <StatusButton
        disabled
        disabledReason={copy.lockedReason}
        label={copy.shareLabel}
        onPress={recordPress}
      />
    )
  },
  play: askWhyItIsLocked,
}

const TIME_AFTER_THE_USUAL_ENDING = 2300

function FailureWithANextTry() {
  const [status, setStatus] = useState<ButtonStatus>('failed')

  function tryAgain() {
    setStatus('loading')
  }

  return (
    <StatusButton
      failedReason={copy.deleteFailedReason}
      label={copy.deleteLabel}
      onPress={tryAgain}
      onStatusChange={recordStatus}
      status={status}
    />
  )
}

async function readReasonThenTryAgain({ canvas, userEvent }: PlayStep) {
  await wait(TIME_AFTER_THE_USUAL_ENDING)

  await expect(findSeenWords(canvas, copy.deleteFailedReason)).toHaveLength(1)
  await expect(recordStatus).not.toHaveBeenCalled()

  await userEvent.click(
    canvas.getByRole('button', { name: `Try again, ${copy.deleteLabel}` }),
  )
  await expect(canvas.queryByText(copy.deleteFailedReason)).toBeNull()
}

export const FailureStaysWithItsReasonUntilTheNextTry: Story = {
  render: FailureWithANextTry,
  play: readReasonThenTryAgain,
}

function showSameWidth() {
  return (
    <View style={styles.start}>
      <Button entrance="none" label={copy.payLabel} />
      <StatusButton entrance="none" label={copy.payLabel} status="loading" />
      <StatusButton entrance="none" label={copy.payLabel} status="failed" />
    </View>
  )
}

async function compareWidths({ canvas }: PlayStep) {
  const [plain, loading, failed] = canvas.getAllByRole('button')
  const plainWidth = plain?.getBoundingClientRect().width

  await expect(loading?.getBoundingClientRect().width).toBe(plainWidth)
  await expect(failed?.getBoundingClientRect().width).toBe(plainWidth)
}

export const StatusKeepsTheWidth: Story = {
  render: showSameWidth,
  play: compareWidths,
}

function showInbox() {
  return (
    <CountButton
      count={128}
      icon={<View />}
      label={copy.inboxLabel}
      size="icon"
      variant="outline"
    />
  )
}

async function findInbox({ canvas }: PlayStep) {
  const inbox = canvas.getByRole('button', { name: 'Inbox, 128 unread' })

  await expect(inbox).toHaveTextContent('99+')
}

export const IconButtonSaysItsLabelAndCount: Story = {
  render: showInbox,
  play: findInbox,
}

const TILT = 'tilt'

// Not a part of the kit. It proves that a movement is one component, and that
// the button takes any of them as it is.
const Tilt: NonNullable<ButtonProps['movement']> = function Tilt({
  children,
  plate,
  isPressed,
  isDisabled,
}) {
  return (
    <View
      style={[
        plate.look,
        isPressed && [plate.pressedLook, styles.tilted],
        isDisabled && plate.disabledLook,
      ]}
      testID={TILT}
    >
      {children}
    </View>
  )
}

async function pressWithAnotherMovement({ args, canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: en.buttonPrimary })
  const plate = canvas.getByTestId(TILT)
  const { height } = plate.getBoundingClientRect()

  await expect(height).toBe(button.getBoundingClientRect().height)
  await expect(plate).toHaveStyle({ transform: 'none' })

  await userEvent.pointer({ keys: '[MouseLeft>]', target: button })
  await waitFor(function isTiltedUnderTheFinger() {
    expect(plate).not.toHaveStyle({ transform: 'none' })
  })

  await userEvent.pointer({ keys: '[/MouseLeft]', target: button })
  await waitFor(function isStraightAgain() {
    expect(plate).toHaveStyle({ transform: 'none' })
  })
  await expect(args.onPress).toHaveBeenCalledTimes(1)
}

export const TakesAnyMovement: Story = {
  args: {
    movement: Tilt,
    onPress: fn(),
  },
  play: pressWithAnotherMovement,
}
