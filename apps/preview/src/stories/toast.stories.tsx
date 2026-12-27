import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, screen, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import {
  Toast,
  Toaster,
  type ToastPosition,
  ToastTitle,
  type ToastVariant,
  ToastViewport,
  toast,
  useToast,
} from 'touchmade/toast'

import copy from '@/copy/toast.json'
import {
  AvatarToastPlate,
  IconToastPlate,
  ImageToastPlate,
  ProgressToastPlate,
  WaitingSample,
} from '@/pages/toast-preview'
import { ToastShowcase } from '@/pages/toast-showcase'
import { dragSlowly, waitMilliseconds } from '@/stories/drag'

const SHORT_STAY_MILLISECONDS = 600
const CALLED_MESSAGE = 'Rota published'
const OWN_MESSAGE = 'Draft saved'
const POSITIONS: readonly ToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
]

interface ToastStoryProps {
  title: string
  description: string
  variant: ToastVariant
}

interface CalledToastProps {
  duration?: number
  showCloseButton?: boolean
}

function ToastStory({ title, description, variant }: ToastStoryProps) {
  return (
    <IconToastPlate description={description} title={title} variant={variant} />
  )
}

function ClosableToastStory() {
  const [isShown, setIsShown] = useState(true)

  function removeToast() {
    setIsShown(false)
  }

  return (
    <View style={looks.stage}>
      {isShown && (
        <IconToastPlate
          description={copy.successDescription}
          title={copy.successTitle}
          variant="success"
          onClose={removeToast}
        />
      )}
    </View>
  )
}

function CalledToast({
  duration = 4000,
  showCloseButton = true,
}: CalledToastProps) {
  function callToast() {
    toast(CALLED_MESSAGE)
  }

  return (
    <View style={looks.stage}>
      <Button entrance="none" label="Show" onPress={callToast} />
      <Toaster duration={duration} showCloseButton={showCloseButton} />
    </View>
  )
}

function UsualStay() {
  return <CalledToast />
}

function ShortStay() {
  return <CalledToast duration={SHORT_STAY_MILLISECONDS} />
}

function WithoutCross() {
  return <CalledToast showCloseButton={false} />
}

function SwipeableAndFixedToast() {
  return (
    <>
      <ProgressToastPlate portion={0.75} />
      <CalledToast />
    </>
  )
}

function EveryPlace() {
  return (
    <View style={looks.wideStage} testID="wide-stage">
      {POSITIONS.map(function showToaster(position) {
        return (
          <Toaster key={position} position={position} toasterId={position} />
        )
      })}
    </View>
  )
}

function DrawnByTheApp() {
  const { toasts } = useToast()
  const [draftCount, setDraftCount] = useState(1)

  function removeDraftNote() {
    setDraftCount(0)
  }

  return (
    <View style={looks.stage}>
      <Text>{`Called: ${toasts.length}`}</Text>

      <ToastViewport position="top-left">
        {draftCount > 0 && (
          <Toast duration={SHORT_STAY_MILLISECONDS} onClose={removeDraftNote}>
            <ToastTitle>{OWN_MESSAGE}</ToastTitle>
          </Toast>
        )}
      </ToastViewport>
    </View>
  )
}

const looks = StyleSheet.create({
  stage: {
    width: 360,
    height: 300,
  },
  wideStage: {
    width: 1000,
    height: 300,
  },
})

const meta = {
  title: 'Toast',
  component: ToastStory,
  args: {
    title: copy.defaultTitle,
    description: copy.defaultDescription,
    variant: 'default',
  },
} satisfies Meta<typeof ToastStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function expectNoToasts() {
  await waitFor(async function areGone() {
    await expect(screen.queryAllByRole('alert')).toHaveLength(0)
  })
}

async function closeByTheCross({ userEvent }: PlayStep) {
  await waitFor(async function isShown() {
    await expect(screen.getByText(copy.successTitle)).toBeVisible()
  })

  await userEvent.click(screen.getByRole('button', { name: copy.closeLabel }))
  await expectNoToasts()
}

async function swipeShortThenFar({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show' }))

  const toastPlate = await canvas.findByRole('alert')
  const restingLeft = toastPlate.getBoundingClientRect().left

  await dragSlowly(toastPlate, 40)
  await expect(canvas.getByText(CALLED_MESSAGE)).toBeVisible()

  await waitFor(async function isBackInPlace() {
    await expect(toastPlate.getBoundingClientRect().left).toBeCloseTo(
      restingLeft,
      0,
    )
  })

  await dragSlowly(toastPlate, 100)
  await expectNoToasts()
}

async function swipeOnlyWhatCanLeave({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show' }))

  await waitFor(async function hasNewToast() {
    await expect(canvas.getAllByRole('alert')).toHaveLength(2)
  })

  const [fixedToast, calledToast] = canvas.getAllByRole('alert')

  if (fixedToast == null || calledToast == null) {
    throw new Error('Expected the fixed toast and the called one')
  }

  await dragSlowly(calledToast, 100)

  await waitFor(async function isGone() {
    await expect(canvas.getAllByRole('alert')).toHaveLength(1)
  })

  await dragSlowly(fixedToast, 100)
  await expect(fixedToast).toBeVisible()
}

async function keepAFingerOnIt({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show' }))

  const toastPlate = await canvas.findByRole('alert')

  fireEvent.touchStart(toastPlate)
  await waitMilliseconds(SHORT_STAY_MILLISECONDS * 2)
  await expect(canvas.getByText(CALLED_MESSAGE)).toBeVisible()

  fireEvent.touchEnd(toastPlate)
  await expectNoToasts()
}

async function holdTheMouseOverIt({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show' }))

  const toastPlate = await canvas.findByRole('alert')

  await userEvent.hover(toastPlate)
  await waitMilliseconds(SHORT_STAY_MILLISECONDS * 2)
  await expect(canvas.getByText(CALLED_MESSAGE)).toBeVisible()

  await userEvent.unhover(toastPlate)
  await expectNoToasts()
}

async function pressTheWords({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show' }))
  await userEvent.click(await canvas.findByText(CALLED_MESSAGE))
  await expectNoToasts()
}

async function archiveTwoAndUndoOne({ canvas, userEvent }: PlayStep) {
  async function archiveFirstInvoice() {
    const [archiveButton] = canvas.getAllByRole('button', {
      name: copy.showcaseArchive,
    })

    if (archiveButton == null) {
      throw new Error('Expected an invoice to archive')
    }

    await userEvent.click(archiveButton)
  }

  await archiveFirstInvoice()
  await archiveFirstInvoice()
  await expect(canvas.getAllByRole('alert')).toHaveLength(2)

  const [undoButton] = canvas.getAllByRole('button', { name: copy.action })

  if (undoButton == null) {
    throw new Error('Expected a toast with an action')
  }

  await userEvent.click(undoButton)

  await waitFor(async function hasOneToastLeft() {
    await expect(canvas.getAllByRole('alert')).toHaveLength(1)
  })
  await expect(canvas.getByText('Juniper Bakery')).toBeVisible()
  await expect(canvas.getByText('Tidewell Dental')).toBeVisible()
  await expect(
    canvas.getAllByRole('button', { name: copy.showcaseArchive }),
  ).toHaveLength(2)

  toast.dismiss()
}

async function failThenTryAgain({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.waitingTrigger }),
  )
  await expect(await canvas.findByText(copy.waitingLoading)).toBeVisible()

  const retryButton = await canvas.findByRole(
    'button',
    { name: copy.waitingRetry },
    { timeout: 3000 },
  )

  await userEvent.click(retryButton)
  await expect(await canvas.findByText(copy.waitingLoading)).toBeVisible()

  await canvas.findByText(copy.waitingSuccess, {}, { timeout: 3000 })
  await expect(canvas.getAllByRole('alert')).toHaveLength(1)

  toast.dismiss()
}

async function showInEveryPlace({ canvas }: PlayStep) {
  for (const position of POSITIONS) {
    toast(position, { toasterId: position, duration: null })
  }

  await waitFor(async function areInPlace() {
    for (const position of POSITIONS) {
      await expect(readPlace(canvas.getByText(position))).toBe(position)
    }
  })

  toast.dismiss()
}

// Where the toast around these words stands on the wide stage.
function readPlace(words: HTMLElement) {
  const plate = words.closest('[role=alert]')
  const stage = screen.getByTestId('wide-stage')

  if (plate == null) {
    throw new Error('Expected a toast around the words')
  }

  const plateFrame = plate.getBoundingClientRect()
  const stageFrame = stage.getBoundingClientRect()
  const roomAbove = plateFrame.top - stageFrame.top
  const roomBelow = stageFrame.bottom - plateFrame.bottom
  const roomLeft = plateFrame.left - stageFrame.left
  const roomRight = stageFrame.right - plateFrame.right

  let height = 'bottom'
  let side = 'center'

  if (roomAbove < roomBelow) {
    height = 'top'
  }

  if (roomLeft < roomRight - 1) {
    side = 'left'
  }

  if (roomRight < roomLeft - 1) {
    side = 'right'
  }

  return `${height}-${side}`
}

async function leaveByItself({ canvas }: PlayStep) {
  await expect(await canvas.findByText(OWN_MESSAGE)).toBeVisible()
  await expectNoToasts()

  await expect(canvas.getByText('Called: 0')).toBeVisible()
  toast(CALLED_MESSAGE)
  await expect(await canvas.findByText('Called: 1')).toBeVisible()

  toast.dismiss()
  await expect(await canvas.findByText('Called: 0')).toBeVisible()
}

export const ClosesByTheCross: Story = {
  render: ClosableToastStory,
  play: closeByTheCross,
}

export const NothingWasSaved: Story = {
  args: {
    title: copy.errorTitle,
    description: copy.errorDescription,
    variant: 'error',
  },
}

export const NothingWasSavedOnRed: Story = {
  args: {
    title: copy.errorTitle,
    description: copy.errorDescription,
    variant: 'destructive',
  },
}

export const LeavingWithoutSaving: Story = {
  args: {
    title: copy.warningTitle,
    description: copy.warningDescription,
    variant: 'warning',
  },
}

export const SomebodyReplied: Story = {
  render: AvatarToastPlate,
}

export const PhotosOnTheirWay: Story = {
  render: function renderPhotosOnTheirWay() {
    return <ProgressToastPlate portion={0.75} />
  },
}

export const PhotoAttached: Story = {
  render: ImageToastPlate,
}

export const TableIsReady: Story = {
  args: {
    title: copy.accentTitle,
    description: copy.accentDescription,
    variant: 'accent',
  },
}

export const QuietHours: Story = {
  args: {
    title: copy.quietTitle,
    description: copy.quietDescription,
    variant: 'quiet',
  },
}

export const JustSaved: Story = {}

export const SixPlaces: Story = {
  render: EveryPlace,
  play: showInEveryPlace,
}

export const FarSwipeDismissesAndShortOneSpringsBack: Story = {
  render: UsualStay,
  play: swipeShortThenFar,
}

export const FarSwipeDismissesOnlyAToastThatCanLeave: Story = {
  render: SwipeableAndFixedToast,
  play: swipeOnlyWhatCanLeave,
}

export const TimeWaitsUnderAFinger: Story = {
  render: ShortStay,
  play: keepAFingerOnIt,
}

export const TimeWaitsUnderTheMouse: Story = {
  render: ShortStay,
  play: holdTheMouseOverIt,
}

export const PressOnTheWordsDismissesWithoutACross: Story = {
  render: WithoutCross,
  play: pressTheWords,
}

export const DrawnByTheAppItself: Story = {
  render: DrawnByTheApp,
  play: leaveByItself,
}

export const SeveralAtOnceAndUndo: Story = {
  render: ToastShowcase,
  play: archiveTwoAndUndoOne,
}

export const FailsThenTriesAgain: Story = {
  render: WaitingSample,
  play: failThenTryAgain,
}
