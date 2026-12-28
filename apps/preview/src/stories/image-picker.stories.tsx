import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { ImagePicker } from 'touchmade/image-picker'

import copy from '@/copy/image-picker.json'
import { ImagePickerShowcase } from '@/pages/image-picker-showcase'

const meta = {
  title: 'Image picker',
  component: ImagePickerShowcase,
} satisfies Meta<typeof ImagePickerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function FirstPhoto() {
  const [photoUri, setPhotoUri] = useState<string | null>(null)

  function choosePhoto() {
    setPhotoUri(copy.forest.uri)
  }

  if (photoUri == null) {
    return <ImagePicker onChoosePhoto={choosePhoto} />
  }

  return <ImagePicker onChoosePhoto={choosePhoto} source={{ uri: photoUri }} />
}

function showFirstPhoto() {
  return (
    <View style={looks.photo}>
      <FirstPhoto />
    </View>
  )
}

function showFromTheRight() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <View style={looks.photo}>
        <ImagePicker defaultTool="light" source={{ uri: copy.forest.uri }} />
      </View>
    </DirectionProvider>
  )
}

async function waitForFirstLayout() {
  function waitForFrame(finish: (time: number) => void) {
    requestAnimationFrame(finish)
  }

  await new Promise(waitForFrame)
  await new Promise(waitForFrame)
}

async function pickABandAndTune({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: 'Light +40' }))
  await expect(canvas.getByRole('button', { name: 'Light +40' })).toBeVisible()
  await expect(canvas.queryByRole('radio')).not.toBeInTheDocument()

  canvas.getByRole('slider', { name: 'Light' }).focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByRole('button', { name: 'Light +45' })).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Warmth 0' }))
  await userEvent.click(canvas.getByRole('radio', { name: 'Warmth −40' }))
  await expect(canvas.getByRole('button', { name: 'Light +45' })).toBeVisible()
  await expect(canvas.getByRole('button', { name: 'Warmth −40' })).toBeVisible()
}

async function compareWithTheOriginal({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Choose a photo' }))

  const photo = canvas.getByRole('button', { name: 'Show the photo as it was' })

  await userEvent.click(photo)
  await expect(canvas.getByText('The photo as it was')).toBeVisible()

  await userEvent.click(photo)
  await expect(canvas.getByText('Pick what to change')).toBeVisible()
}

// The photo is 300 wide and its scale goes over 200, so 30 is 20 of them.
async function slideToTheLeftForMore({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()
  await userEvent.click(canvas.getByRole('radio', { name: 'Light 0' }))

  const photo = canvas.getByRole('slider', { name: 'Light' })
  const start = { clientX: 150, clientY: 80, pageX: 150, pageY: 80 }
  const end = { ...start, clientX: 120, pageX: 120 }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: photo, coords: start },
    { target: photo, coords: end },
    { keys: '[/MouseLeft]', target: photo, coords: end },
  ])

  await waitFor(function seesMoreLight() {
    expect(canvas.getByRole('button', { name: 'Light +20' })).toBeVisible()
  })
}

export const PhotoForTheDiary: Story = {
  play: pickABandAndTune,
}

export const FirstPhotoOfAll: Story = {
  render: showFirstPhoto,
  play: compareWithTheOriginal,
}

export const FromTheRight: Story = {
  render: showFromTheRight,
  play: slideToTheLeftForMore,
}

const looks = StyleSheet.create({
  photo: {
    width: 300,
  },
})
