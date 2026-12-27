import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/camera-capture.json'
import { CameraCaptureShowcase } from '@/pages/camera-capture-showcase'

const meta = {
  title: 'Camera capture',
  component: CameraCaptureShowcase,
} satisfies Meta<typeof CameraCaptureShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const LONG_WAIT = { timeout: 4000 }

async function takePictures({ canvas, userEvent }: PlayStep) {
  const shutter = canvas.getByRole('button', { name: 'Take a picture' })

  await userEvent.click(shutter)
  await expect(canvas.getByText(copy.showcaseOnePicture)).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Last picture' }),
  ).toBeInTheDocument()

  shutter.focus()
  await userEvent.keyboard('{Enter}')
  await expect(canvas.getByText('2 pictures taken')).toBeVisible()
}

async function filmByHolding({ canvas, userEvent }: PlayStep) {
  const shutter = canvas.getByRole('button', { name: 'Take a picture' })

  await userEvent.pointer({ keys: '[MouseLeft>]', target: shutter })
  await canvas.findByText(copy.showcaseFilming, {}, LONG_WAIT)
  await expect(shutter).toHaveAccessibleName('Stop filming')

  await userEvent.pointer({ keys: '[/MouseLeft]', target: shutter })
  await expect(canvas.getByText(copy.showcaseOneFilm)).toBeVisible()
  await expect(shutter).toHaveAccessibleName('Take a picture')
}

async function filmInVideoMode({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: 'Video' }))

  const shutter = canvas.getByRole('button', { name: 'Start filming' })

  await userEvent.click(shutter)
  await expect(canvas.getByText('0:00')).toBeVisible()
  await canvas.findByText('0:01', {}, LONG_WAIT)

  await userEvent.click(shutter)
  await expect(canvas.getByText(copy.showcaseOneFilm)).toBeVisible()
}

async function zoomWithTheKeys({ canvas, userEvent }: PlayStep) {
  const zoom = canvas.getByRole('slider', { name: 'Zoom' })

  zoom.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(zoom).toHaveAttribute('aria-valuetext', '2×')

  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  await expect(zoom).toHaveAttribute('aria-valuetext', '5×')
}

export const TakingPictures: Story = { play: takePictures }

export const HoldingToFilm: Story = { play: filmByHolding }

export const FilmingInVideoMode: Story = { play: filmInVideoMode }

export const ZoomByKeyboard: Story = { play: zoomWithTheKeys }
