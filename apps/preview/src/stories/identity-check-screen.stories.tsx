import type { Meta, StoryObj } from '@storybook/react-native'
import {
  IdentityCheckScreen,
  type IdentityDocument,
  type IdentityReview,
  type IdentityShot,
  type SentIdentity,
} from 'base-native/identity-check-screen'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import copy from '@/copy/identity-check-screen.json'
import { IdentityScene } from '@/docs/identity-check-scene'

const documents: IdentityDocument[] = [
  { id: 'licence', kind: 'card', ...copy.documents.licence },
  { id: 'passport', kind: 'page', ...copy.documents.passport },
]

const cutCorner: IdentityReview = {
  status: 'rejected',
  id: 'answer-1',
  problems: [{ step: 'front', reason: copy.answers.cutCorner }],
}

const expired: IdentityReview = {
  status: 'rejected',
  id: 'answer-1',
  problems: [{ step: 'document', reason: copy.answers.expired }],
}

function showCamera(shot: IdentityShot, { kind }: IdentityDocument) {
  return <IdentityScene documentKind={kind} shot={shot} />
}

async function takePicture(shot: IdentityShot) {
  return { uri: `${shot}.jpg` }
}

async function acceptPictures(_identity: SentIdentity) {}

async function loseConnection() {
  throw new Error('No connection')
}

const meta: Meta<typeof IdentityCheckScreen> = {
  title: 'Identity check screen',
  component: IdentityCheckScreen,
  args: {
    camera: showCamera,
    documents,
    pictureUse: copy.pictureUse,
    reason: copy.reason,
    onBack: fn(),
    onDone: fn(),
    onHelp: fn(),
    onOpenSettings: fn(),
    onPicturesUnneeded: fn(),
    onPrivacy: fn(),
    onSend: fn(acceptPictures),
    onTakePicture: fn(takePicture),
  },
  decorators: [
    function standOnAPhone(Story) {
      return (
        <View style={looks.phone}>
          <Story />
        </View>
      )
    },
  ],
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
})

export default meta

type Story = StoryObj<typeof IdentityCheckScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function press({ canvas, userEvent }: PlayStep, name: string) {
  const button = await canvas.findByRole('button', { name })

  await userEvent.click(button)
}

async function chooseLicence(step: PlayStep) {
  await press(step, 'Continue')
  await press(step, 'Driving licence, Front and back')
}

async function takeAndUse(step: PlayStep) {
  await press(step, 'Take the picture')
  await press(step, 'Use this picture')
}

async function sendThreePictures(step: PlayStep) {
  await chooseLicence(step)
  await step.canvas.findByText('The front')
  await takeAndUse(step)
  await step.canvas.findByText('Now the back')
  await takeAndUse(step)
  await step.canvas.findByText('Now your face')
  await takeAndUse(step)
  await press(step, 'Send 3 pictures')
}

async function goThroughEverything(step: PlayStep) {
  const { args, canvas } = step

  // Said before the camera opens, in the app's own words.
  await expect(canvas.getByText(copy.pictureUse.purpose)).toBeVisible()
  await expect(canvas.getByText(copy.pictureUse.seenBy)).toBeVisible()
  await expect(canvas.getByText(copy.pictureUse.keptUntil)).toBeVisible()

  await sendThreePictures(step)
  await canvas.findByRole('heading', {
    name: 'Your pictures are being checked',
  })

  await expect(args.onSend).toHaveBeenCalledTimes(1)
  await expect(args.onSend).toHaveBeenCalledWith({
    documentId: 'licence',
    pictures: { front: 'front.jpg', back: 'back.jpg', selfie: 'selfie.jpg' },
  })
}

async function keepPicturesWithoutConnection(step: PlayStep) {
  await sendThreePictures(step)

  const problem = await step.canvas.findByRole('alert')

  await expect(problem).toHaveTextContent(
    'That didn’t go through. Check your connection and try again, your pictures are still here.',
  )
  await press(step, 'Send 3 pictures')
  await expect(step.args.onSend).toHaveBeenCalledTimes(2)
}

async function takeOnlyTheFrontAgain(step: PlayStep) {
  const { args, canvas } = step

  await canvas.findByText(copy.answers.cutCorner)
  await press(step, 'Take it again')

  // The reason stays in sight while the picture is taken.
  await canvas.findByText(copy.answers.cutCorner)
  await takeAndUse(step)
  await press(step, 'Send 1 picture')
  await canvas.findByRole('heading', {
    name: 'Your pictures are being checked',
  })

  await expect(args.onSend).toHaveBeenCalledWith({
    documentId: 'licence',
    pictures: { front: 'front.jpg' },
  })
}

async function takeAnotherDocument(step: PlayStep) {
  const { args, canvas } = step

  await canvas.findByText(copy.answers.expired)
  await press(step, 'Choose another document')
  await press(step, 'Passport, The page with your photo')
  await canvas.findByText('The page with your photo')
  await takeAndUse(step)
  await press(step, 'Send 1 picture')
  await canvas.findByRole('heading', {
    name: 'Your pictures are being checked',
  })

  await expect(args.onSend).toHaveBeenCalledWith({
    documentId: 'passport',
    pictures: { front: 'front.jpg' },
  })
}

async function goBackWithoutLosingAPicture(step: PlayStep) {
  const { args, canvas } = step

  await chooseLicence(step)
  await takeAndUse(step)
  await canvas.findByText('Now the back')

  await press(step, 'Back')
  await canvas.findByText('Can you read every word?')
  await press(step, 'Use this picture')
  await canvas.findByText('Now the back')

  await expect(args.onTakePicture).toHaveBeenCalledTimes(1)
}

async function sayWhatWasWrong() {
  return { message: copy.blurred }
}

async function hearThatItIsBlurred(step: PlayStep) {
  await chooseLicence(step)
  await press(step, 'Take the picture')
  await step.canvas.findByText(copy.blurred)
  await expect(
    step.canvas.getByRole('button', { name: 'Take the picture' }),
  ).toBeEnabled()
}

async function openSettings(step: PlayStep) {
  await chooseLicence(step)
  await step.canvas.findByText('The camera is off for this app')
  await press(step, 'Open Settings')
  await expect(step.args.onOpenSettings).toHaveBeenCalledTimes(1)
}

// The app's team says no twice for the same reason.
function StrictTeam(props: Parameters<typeof IdentityCheckScreen>[0]) {
  const [review, setReview] = useState<IdentityReview>(cutCorner)

  async function sendToTeam() {
    setReview({ status: 'waiting', line: copy.answers.waiting })

    setTimeout(function sayNoAgain() {
      setReview({ ...cutCorner })
    }, 400)
  }

  return <IdentityCheckScreen {...props} review={review} onSend={sendToTeam} />
}

function showStrictTeam(props: Parameters<typeof IdentityCheckScreen>[0]) {
  return <StrictTeam {...props} />
}

// A fast team: its second no comes without a "waiting" in between.
function FastTeam(props: Parameters<typeof IdentityCheckScreen>[0]) {
  const [answerCount, setAnswerCount] = useState(1)

  async function sendToTeam() {
    setTimeout(function sayNoAgain() {
      setAnswerCount(answerCount + 1)
    }, 300)
  }

  return (
    <IdentityCheckScreen
      {...props}
      review={{
        status: 'rejected',
        id: `answer-${answerCount}`,
        problems: [{ step: 'front', reason: copy.answers.cutCorner }],
      }}
      onSend={sendToTeam}
    />
  )
}

function showFastTeam(props: Parameters<typeof IdentityCheckScreen>[0]) {
  return <FastTeam {...props} />
}

async function hearASecondNoAtOnce(step: PlayStep) {
  await press(step, 'Take it again')
  await takeAndUse(step)
  await press(step, 'Send 1 picture')
  await step.canvas.findByRole('heading', {
    name: 'Your pictures are being checked',
  })
  await step.canvas.findByText(copy.answers.cutCorner)
  await step.canvas.findByRole('button', { name: 'Take it again' })
}

const SLOW_CAPTURE_MILLISECONDS = 1200

// The camera needs long for the licence, and is quick for the passport.
async function takeLicenceSlowly(
  shot: IdentityShot,
  { kind }: IdentityDocument,
) {
  if (kind == 'card') {
    await new Promise(function wait(finish) {
      setTimeout(finish, SLOW_CAPTURE_MILLISECONDS)
    })
  }

  return { uri: `${kind}-${shot}.jpg` }
}

async function dropALatePicture(step: PlayStep) {
  const { args, canvas } = step

  await chooseLicence(step)
  await press(step, 'Take the picture')
  await press(step, 'Back')
  await press(step, 'Passport, The page with your photo')
  await canvas.findByText('The page with your photo')

  await waitFor(
    function isGivenBack() {
      expect(args.onPicturesUnneeded).toHaveBeenCalledWith(['card-front.jpg'])
    },
    { timeout: 4000 },
  )

  // The picture of the licence never shows up for the passport.
  await expect(canvas.queryByText('Can you read every word?')).toBeNull()

  await takeAndUse(step)
  await canvas.findByText('Now your face')
  await takeAndUse(step)
  await press(step, 'Send 2 pictures')
  await canvas.findByRole('heading', {
    name: 'Your pictures are being checked',
  })

  await expect(args.onSend).toHaveBeenCalledWith({
    documentId: 'passport',
    pictures: { front: 'page-front.jpg', selfie: 'page-selfie.jpg' },
  })
}

function createNumberedCamera() {
  let pictureCount = 0

  return async function takeNumberedPicture() {
    pictureCount += 1

    return { uri: `picture-${pictureCount}.jpg` }
  }
}

async function giveEveryPictureBack(step: PlayStep) {
  const { args, canvas } = step

  await chooseLicence(step)
  await press(step, 'Take the picture')
  await press(step, 'Take it again')
  await waitFor(function isFirstGivenBack() {
    expect(args.onPicturesUnneeded).toHaveBeenCalledWith(['picture-1.jpg'])
  })

  await takeAndUse(step)
  await canvas.findByText('Now the back')
  await takeAndUse(step)
  await canvas.findByText('Now your face')
  await takeAndUse(step)

  // They are still needed until they arrived.
  await press(step, 'Send 3 pictures')
  await canvas.findByRole('alert')
  await expect(args.onPicturesUnneeded).toHaveBeenCalledTimes(1)

  await press(step, 'Send 3 pictures')
  await canvas.findByRole('heading', {
    name: 'Your pictures are being checked',
  })
  await waitFor(function areAllGivenBack() {
    expect(args.onPicturesUnneeded).toHaveBeenLastCalledWith(
      expect.arrayContaining([
        'picture-2.jpg',
        'picture-3.jpg',
        'picture-4.jpg',
      ]),
    )
  })
}

function createShakyConnection() {
  let sendCount = 0

  return async function sendSecondTime() {
    sendCount += 1

    if (sendCount == 1) {
      return { message: 'No connection' }
    }

    return undefined
  }
}

function LeavesHalfway(props: Parameters<typeof IdentityCheckScreen>[0]) {
  const [isOpen, setIsOpen] = useState(true)

  function leave() {
    setIsOpen(false)
  }

  return (
    <>
      {isOpen && <IdentityCheckScreen {...props} />}
      <Pressable role="button" onPress={leave}>
        <Text>Leave the app’s page</Text>
      </Pressable>
    </>
  )
}

function showLeavesHalfway(props: Parameters<typeof IdentityCheckScreen>[0]) {
  return <LeavesHalfway {...props} />
}

async function givePicturesBackWhenLeaving(step: PlayStep) {
  const { args, canvas } = step

  await chooseLicence(step)
  await takeAndUse(step)
  await canvas.findByText('Now the back')
  await press(step, 'Leave the app’s page')
  await waitFor(function isGivenBack() {
    expect(args.onPicturesUnneeded).toHaveBeenCalledWith(['front.jpg'])
  })
}

function moveAppTo(place: 'visible' | 'hidden') {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: place,
  })
  document.dispatchEvent(new Event('visibilitychange'))
}

function isInSight(element: HTMLElement) {
  const { left, top, width, height } = element.getBoundingClientRect()
  const seenElement = document.elementFromPoint(
    left + width / 2,
    top + height / 2,
  )

  return element.contains(seenElement)
}

async function hidePicturesBehindOtherApps(step: PlayStep) {
  await chooseLicence(step)
  await press(step, 'Take the picture')

  const button = await step.canvas.findByRole('button', {
    name: 'Use this picture',
  })

  await expect(isInSight(button)).toBe(true)

  moveAppTo('hidden')
  await waitFor(function isCovered() {
    expect(isInSight(button)).toBe(false)
  })

  moveAppTo('visible')
  await waitFor(function isBack() {
    expect(isInSight(button)).toBe(true)
  })
}

async function sayEveryChangeOnce(step: PlayStep) {
  const { canvas } = step

  await chooseLicence(step)
  await canvas.findByText('The front Fit all four corners into the frame')
  await press(step, 'Take the picture')

  const spokenWords = await canvas.findAllByText(
    'Can you read every word? Nothing cut off, no bright spots',
  )

  await expect(spokenWords).toHaveLength(1)
  await expect(spokenWords[0]).toHaveAttribute('aria-live', 'polite')
}

async function hearTheSameNoTwice(step: PlayStep) {
  await press(step, 'Take it again')
  await takeAndUse(step)
  await press(step, 'Send 1 picture')
  await step.canvas.findByText(copy.answers.waiting)
  await step.canvas.findByText(copy.answers.cutCorner)
  await step.canvas.findByRole('button', { name: 'Take it again' })
}

// Pressed by hand, because userEvent waits a moment first.
async function pressAsSoonAsItIsThere(step: PlayStep) {
  await press(step, 'Take it again')

  const shutter = await step.canvas.findByRole('button', {
    name: 'Take the picture',
  })

  shutter.click()
  await step.canvas.findByRole('button', { name: 'Use this picture' })
}

async function goOnWhenAccepted(step: PlayStep) {
  await step.canvas.findByText('It’s you')
  await press(step, 'Continue')
  await expect(step.args.onDone).toHaveBeenCalledTimes(1)
}

async function getHelpWhenRefused(step: PlayStep) {
  await step.canvas.findByText('We couldn’t check who you are')
  await press(step, 'Get help')
  await expect(step.args.onHelp).toHaveBeenCalledTimes(1)
}

export const Everything: Story = { play: goThroughEverything }

export const NoConnection: Story = {
  args: { onSend: fn(loseConnection) },
  play: keepPicturesWithoutConnection,
}

export const OnePictureAgain: Story = {
  args: { defaultDocumentId: 'licence', review: cutCorner },
  play: takeOnlyTheFrontAgain,
}

export const AnotherDocument: Story = {
  args: { defaultDocumentId: 'licence', review: expired },
  play: takeAnotherDocument,
}

export const SameNoTwice: Story = {
  args: { defaultDocumentId: 'licence' },
  render: showStrictTeam,
  play: hearTheSameNoTwice,
}

export const SameNoAtOnce: Story = {
  args: { defaultDocumentId: 'licence' },
  render: showFastTeam,
  play: hearASecondNoAtOnce,
}

export const PressedAtOnce: Story = {
  args: { defaultDocumentId: 'licence', review: cutCorner },
  play: pressAsSoonAsItIsThere,
}

export const LatePicture: Story = {
  args: { onTakePicture: fn(takeLicenceSlowly) },
  play: dropALatePicture,
}

export const PicturesGivenBack: Story = {
  args: {
    onSend: fn(createShakyConnection()),
    onTakePicture: fn(createNumberedCamera()),
  },
  play: giveEveryPictureBack,
}

export const LeftHalfway: Story = {
  render: showLeavesHalfway,
  play: givePicturesBackWhenLeaving,
}

export const BehindOtherApps: Story = { play: hidePicturesBehindOtherApps }

export const Spoken: Story = { play: sayEveryChangeOnce }

export const OneStepBack: Story = { play: goBackWithoutLosingAPicture }

export const Blurred: Story = {
  args: { onTakePicture: fn(sayWhatWasWrong) },
  play: hearThatItIsBlurred,
}

export const CameraIsOff: Story = {
  args: { cameraBlocked: true },
  play: openSettings,
}

export const Accepted: Story = {
  args: { review: { status: 'accepted', line: copy.answers.accepted } },
  play: goOnWhenAccepted,
}

export const Refused: Story = {
  args: {
    review: {
      status: 'rejected',
      id: 'answer-1',
      line: copy.answers.refused,
      problems: [],
    },
  },
  play: getHelpWhenRefused,
}
