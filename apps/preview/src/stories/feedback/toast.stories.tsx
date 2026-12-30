import type { Meta, StoryObj } from '@storybook/react-native'
import { type ReactNode, useRef, useState } from 'react'
import { StyleSheet, Text, View, type ViewInstance } from 'react-native'
import { expect, fireEvent, screen, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { Dialog } from 'touchmade/dialog'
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
  WaitingExample,
} from '@/examples/feedback/toast-examples'
import { ToastShowcase } from '@/examples/feedback/toast-showcase'
import { AppWithMotion } from '@/stories/steps/app-with-motion'
import { dragSlowly } from '@/stories/steps/drag'
import { holdMovements } from '@/stories/steps/held-movements'
import { isToastInButton } from '@/stories/steps/toast-in-button'
import { wait } from '@/stories/steps/wait'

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

interface RotaDialogProps {
  children: ReactNode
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
    <View style={styles.stage}>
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
    <View style={styles.stage}>
      <Button entrance="none" label="Show" onPress={callToast} />
      <Toaster duration={duration} showCloseButton={showCloseButton} />
    </View>
  )
}

function UsualStay() {
  return <CalledToast />
}

function ClassicStay() {
  return (
    <AppWithMotion selection="classic">
      <CalledToast />
    </AppWithMotion>
  )
}

function StayInDialog() {
  return (
    <RotaDialog>
      <Button entrance="none" label="Show" onPress={callFromDialog} />
      <Toaster />
    </RotaDialog>
  )
}

function StayOfTheAppInDialog() {
  return (
    <View style={styles.stage}>
      <Toaster />
      <RotaDialog>
        <Button entrance="none" label="Show" onPress={callFromDialog} />
      </RotaDialog>
    </View>
  )
}

function StayOfAButtonBehindTheDialog() {
  const pageButton = useRef<ViewInstance>(null)

  function callFromPageButton() {
    toast(CALLED_MESSAGE, { from: pageButton })
  }

  return (
    <View style={styles.stage}>
      <View ref={pageButton} testID="page button" style={styles.pageButton} />
      <Toaster />
      <RotaDialog>
        <Button entrance="none" label="Show" onPress={callFromPageButton} />
      </RotaDialog>
    </View>
  )
}

function RotaDialog({ children }: RotaDialogProps) {
  return (
    <Dialog
      closeLabel={copy.closeLabel}
      description={copy.showcaseNotSaved}
      open
      title={copy.showcaseTitle}
      onOpenChange={keepOpen}
    >
      {children}
    </Dialog>
  )
}

function keepOpen() {}

function callFromDialog() {
  toast(CALLED_MESSAGE)
}

function StayWithUndo() {
  function callToast() {
    toast(CALLED_MESSAGE, { actionLabel: copy.action, duration: null })
  }

  return (
    <View style={styles.stage}>
      <Button entrance="none" label="Show" onPress={callToast} />
      <Toaster />
    </View>
  )
}

function StayWithoutButton() {
  function callToast() {
    toast(CALLED_MESSAGE, { from: null })
  }

  return (
    <View style={styles.stage}>
      <Button entrance="none" label="Show" onPress={callToast} />
      <Toaster />
    </View>
  )
}

function StayOfGoneButton() {
  const [isDeleted, setIsDeleted] = useState(false)

  function deleteRota() {
    setIsDeleted(true)
    toast(CALLED_MESSAGE)
  }

  return (
    <View style={styles.stage}>
      {isDeleted == false && (
        <Button entrance="none" label="Show" onPress={deleteRota} />
      )}
      <Toaster />
    </View>
  )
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
    <View style={styles.wideStage} testID="wide-stage">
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
    <View style={styles.stage}>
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

const styles = StyleSheet.create({
  stage: {
    width: 360,
    height: 300,
  },
  pageButton: {
    width: 80,
    height: 40,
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
  await wait(SHORT_STAY_MILLISECONDS * 2)
  await expect(canvas.getByText(CALLED_MESSAGE)).toBeVisible()

  fireEvent.touchEnd(toastPlate)
  await expectNoToasts()
}

async function holdTheMouseOverIt({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show' }))

  const toastPlate = await canvas.findByRole('alert')

  await userEvent.hover(toastPlate)
  await wait(SHORT_STAY_MILLISECONDS * 2)
  await expect(canvas.getByText(CALLED_MESSAGE)).toBeVisible()

  await userEvent.unhover(toastPlate)
  await expectNoToasts()
}

async function pressTheWords({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show' }))
  await userEvent.click(await canvas.findByText(CALLED_MESSAGE))
  await expectNoToasts()
}

function findToastAround(words: HTMLElement) {
  const plate = words.closest('[role=alert]')

  if (plate == null) {
    throw new Error('Expected a toast around the words')
  }

  return plate
}

function readWay(from: Element, to: Element) {
  const fromFrame = from.getBoundingClientRect()
  const toFrame = to.getBoundingClientRect()

  return toFrame.top - fromFrame.bottom
}

async function saveSendAndUndoTheFirst({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseSave }))
  await expect(await canvas.findByText(copy.showcaseSaved)).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseSend }))

  const savedToast = findToastAround(await canvas.findByText(copy.savedTitle))
  const notSentToast = findToastAround(
    await canvas.findByText(copy.notSentTitle),
  )

  await waitFor(async function liesInAPile() {
    await expect(readWay(savedToast, notSentToast)).toBeLessThan(-20)
  })

  // The mouse spreads the pile, so the older one can be reached.
  await userEvent.hover(notSentToast)
  await waitFor(async function standsAlone() {
    await expect(readWay(notSentToast, savedToast)).toBeGreaterThan(6)
  })

  await userEvent.click(canvas.getByRole('button', { name: copy.action }))
  await expect(canvas.getByText(copy.showcaseNotSaved)).toBeVisible()

  await waitFor(async function hasOneToastLeft() {
    await expect(canvas.getAllByRole('alert')).toHaveLength(1)
  })
  await expect(canvas.getByText(copy.notSentTitle)).toBeVisible()

  toast.dismiss()
}

async function comeOutOfTheButton({ userEvent }: PlayStep) {
  const button = await screen.findByRole('button', { name: 'Show' })
  const { endMovements } = holdMovements()

  await userEvent.click(button)
  await waitFor(async function startsInTheButton() {
    await expect(isToastInButton(button)).toBe(true)
  })

  await endMovements()
  await waitFor(async function hasLanded() {
    await expect(isToastInButton(button)).toBe(false)
  })
  await expect(screen.getByText(CALLED_MESSAGE)).toBeVisible()

  await endMovements()
  toast.dismiss()
}

async function runBackIntoTheButton({ canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: 'Show' })

  await userEvent.click(button)
  await expect(await canvas.findByText(CALLED_MESSAGE)).toBeVisible()

  const { showLastPicture, endMovements } = holdMovements()

  await userEvent.click(canvas.getByRole('button', { name: copy.action }))
  await expect(isToastInButton(button)).toBe(false)

  await showLastPicture()
  await expect(isToastInButton(button)).toBe(true)

  await endMovements()
  await expect(canvas.queryByRole('alert')).toBeNull()
}

async function arriveInItsPlace(step: PlayStep) {
  const button = await screen.findByRole('button', { name: 'Show' })

  await showAwayFrom(button, step)
}

async function arriveWithoutThePageButton(step: PlayStep) {
  await showAwayFrom(step.canvas.getByTestId('page button'), step)
}

async function showAwayFrom(source: Element, { userEvent }: PlayStep) {
  const showButton = await screen.findByRole('button', { name: 'Show' })
  const { endMovements } = holdMovements()

  await userEvent.click(showButton)
  await expect(await screen.findByText(CALLED_MESSAGE)).toBeInTheDocument()

  // A drop would show up in its source now, and stay there while it is held.
  await wait(100)
  await expect(isToastInButton(source)).toBe(false)

  await endMovements()
  await expect(screen.getByText(CALLED_MESSAGE)).toBeVisible()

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
  play: saveSendAndUndoTheFirst,
}

export const ComesOutOfItsButton: Story = {
  render: UsualStay,
  play: comeOutOfTheButton,
}

export const ComesOutOfItsButtonInADialog: Story = {
  render: StayInDialog,
  play: comeOutOfTheButton,
}

export const ToastOfTheAppComesOutOfAButtonInADialog: Story = {
  render: StayOfTheAppInDialog,
  play: comeOutOfTheButton,
}

// On a phone a dialog is a window of its own, and no drop gets into it.
export const ArrivesInItsPlaceFromAButtonBehindTheDialog: Story = {
  render: StayOfAButtonBehindTheDialog,
  play: arriveWithoutThePageButton,
}

export const RunsBackIntoItsButton: Story = {
  render: StayWithUndo,
  play: runBackIntoTheButton,
}

export const ArrivesInItsPlaceInAClassicApp: Story = {
  render: ClassicStay,
  play: arriveInItsPlace,
}

export const ArrivesInItsPlaceWithoutAButton: Story = {
  render: StayWithoutButton,
  play: arriveInItsPlace,
}

export const ArrivesInItsPlaceWhenItsButtonIsGone: Story = {
  render: StayOfGoneButton,
  play: arriveInItsPlace,
}

export const FailsThenTriesAgain: Story = {
  render: WaitingExample,
  play: failThenTryAgain,
}
