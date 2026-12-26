import type { Meta, StoryObj } from '@storybook/react-native'
import { ImageCropper } from 'base-native/image-cropper'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/image-cropper.json'
import { RIDGE_PHOTO_RATIO, RidgePhoto } from '@/pages/image-cropper-photo'
import { ImageCropperShowcase } from '@/pages/image-cropper-showcase'

const meta = {
  title: 'Image cropper',
  component: ImageCropperShowcase,
} satisfies Meta<typeof ImageCropperShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const START = { x: 0.3, y: 0.3, width: 0.2, height: 0.3, turn: 0 }

function CropWithNumbers() {
  const [crop, setCrop] = useState(START)
  const numbers = [crop.x, crop.y, crop.width, crop.height]

  function writeShare(share: number) {
    return share.toFixed(2)
  }

  return (
    <View style={looks.narrow}>
      <ImageCropper
        onValueChange={setCrop}
        photoRatio={RIDGE_PHOTO_RATIO}
        picture={<RidgePhoto />}
        value={crop}
      />
      <Text testID="crop">
        {`${numbers.map(writeShare).join(' ')} turned ${crop.turn}`}
      </Text>
    </View>
  )
}

function showNumbers() {
  return <CropWithNumbers />
}

async function waitForFirstLayout() {
  function waitForFrame(finish: (time: number) => void) {
    requestAnimationFrame(finish)
  }

  await new Promise(waitForFrame)
  await new Promise(waitForFrame)
}

// The frame is 300 less its two edges wide, so 82 is a third of it.
async function dragPhoto({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const photo = canvas.getByLabelText('Photo in the frame')
  const start = { clientX: 150, clientY: 150, pageX: 150, pageY: 150 }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: photo, coords: start },
    { target: photo, coords: { ...start, clientX: 191, pageX: 191 } },
    { target: photo, coords: { ...start, clientX: 232, pageX: 232 } },
    {
      keys: '[/MouseLeft]',
      target: photo,
      coords: { ...start, clientX: 232, pageX: 232 },
    },
  ])

  await expect(canvas.getByTestId('crop')).toHaveTextContent(
    '0.23 0.30 0.20 0.30 turned 0',
  )
}

async function pullPastTheEdge({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const photo = canvas.getByLabelText('Photo in the frame')
  const start = { clientX: 20, clientY: 150, pageX: 20, pageY: 150 }
  const far = { ...start, clientX: 900, pageX: 900 }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: photo, coords: start },
    { target: photo, coords: far },
    { keys: '[/MouseLeft]', target: photo, coords: far },
  ])

  await expect(canvas.getByTestId('crop')).toHaveTextContent(
    '0.00 0.30 0.20 0.30 turned 0',
  )
}

async function cropWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await expect(canvas.getByLabelText('Photo in the frame')).toHaveFocus()

  await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
  await expect(canvas.getByTestId('crop')).toHaveTextContent(
    '0.32 0.30 0.20 0.30 turned 0',
  )

  await userEvent.keyboard('-')
  await expect(canvas.getByTestId('crop')).toHaveTextContent(
    '0.31 0.28 0.22 0.33 turned 0',
  )
}

async function turnAndStartOver({ canvas, userEvent }: PlayStep) {
  const numbers = canvas.getByTestId('crop')

  await userEvent.click(canvas.getByRole('button', { name: 'Turn a quarter' }))
  await expect(numbers).toHaveTextContent('turned 90')

  const ruler = canvas.getByRole('slider', { name: 'Straighten' })

  ruler.focus()
  await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
  await expect(numbers).toHaveTextContent('turned 89')
  await expect(ruler).toHaveAttribute('aria-valuetext', '−1.0°')

  await userEvent.click(canvas.getByRole('button', { name: 'Start over' }))
  await expect(numbers).toHaveTextContent('0.17 0.00 0.67 1.00 turned 0')
}

async function saveProfilePhoto({ canvas, userEvent }: PlayStep) {
  const zoom = canvas.getByRole('slider', { name: 'Closer' })

  zoom.focus()
  await userEvent.keyboard('{End}')
  await expect(zoom).toHaveAttribute('aria-valuetext', '4.0×')

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseSave }))
  await expect(canvas.getByText(copy.showcaseSaved)).toBeVisible()

  zoom.focus()
  await userEvent.keyboard('{Home}')
  await expect(zoom).toHaveAttribute('aria-valuetext', '4.0×')
}

function CropOfWrongShape() {
  const [crop, setCrop] = useState({ ...START, height: 0.9 })

  return (
    <View style={looks.narrow}>
      <ImageCropper
        onValueChange={setCrop}
        photoRatio={RIDGE_PHOTO_RATIO}
        picture={<RidgePhoto />}
        value={crop}
      />
      <Text testID="crop">{crop.height.toFixed(2)}</Text>
    </View>
  )
}

function showWrongShape() {
  return <CropOfWrongShape />
}

async function hearTheCropThatIsShown({ canvas }: PlayStep) {
  await waitFor(async function hearFittedCrop() {
    await expect(canvas.getByTestId('crop')).toHaveTextContent('0.30')
  })
}

const looks = StyleSheet.create({
  narrow: {
    width: 300,
  },
})

export const ProfilePhoto: Story = {
  play: saveProfilePhoto,
}

export const PhotoFollowsTheFinger: Story = {
  render: showNumbers,
  play: dragPhoto,
}

export const FrameIsNeverEmpty: Story = {
  render: showNumbers,
  play: pullPastTheEdge,
}

export const WithTheKeyboard: Story = {
  render: showNumbers,
  play: cropWithTheKeyboard,
}

export const TurnedAndStartedOver: Story = {
  render: showNumbers,
  play: turnAndStartOver,
}

function showLockedPhoto() {
  return (
    <ImageCropper
      disabled={true}
      photoRatio={RIDGE_PHOTO_RATIO}
      picture={<RidgePhoto />}
    />
  )
}

async function scrollOverLockedPhoto({ canvas }: PlayStep) {
  await waitForFirstLayout()

  const photo = canvas.getByLabelText('Photo in the frame')

  await expect(getComputedStyle(photo).touchAction).toBe('pan-y')
}

export const LockedPhotoLetsThePageScroll: Story = {
  render: showLockedPhoto,
  play: scrollOverLockedPhoto,
}

export const AppHearsTheFittedCrop: Story = {
  render: showWrongShape,
  play: hearTheCropThatIsShown,
}
