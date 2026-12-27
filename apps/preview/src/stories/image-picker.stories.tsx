import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'
import { ImagePicker } from 'touchmade/image-picker'

import copy from '@/copy/image-picker.json'

function ImagePickerStory() {
  return <ImagePicker labels={copy.labels} />
}

const meta = {
  title: 'Image picker',
  component: ImagePickerStory,
} satisfies Meta<typeof ImagePickerStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function turnThePicture({ canvas, userEvent }: PlayStep) {
  const uprightReadout = `0${copy.labels.degreeMark}`
  const rightAngleReadout = `90${copy.labels.degreeMark}`
  const rotate = canvas.getByRole('button', { name: copy.labels.rotate })

  await expect(canvas.getByText(uprightReadout)).toBeVisible()

  await userEvent.click(rotate)

  await expect(canvas.getByText(rightAngleReadout)).toBeVisible()
}

export const Adjust: Story = {
  play: turnThePicture,
}
