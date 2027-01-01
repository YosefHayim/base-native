import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'

import copy from '@/copy/photo-grid.json'
import { HOLIDAY_ALBUM } from '@/examples/media/photo-grid-album'
import { PhotoGridShowcase } from '@/examples/media/photo-grid-showcase'

const meta = {
  title: 'Photo grid',
  component: PhotoGridShowcase,
} satisfies Meta<typeof PhotoGridShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

function readLabel(photoIndex: number) {
  return HOLIDAY_ALBUM[photoIndex]?.label ?? ''
}

function findFirstPhoto(canvas: Canvas) {
  return canvas.getByRole('button', { name: readLabel(0) })
}

function readWidth(photo: HTMLElement) {
  return photo.getBoundingClientRect().width
}

// The grid is hidden until it knows its own width.
async function readSettledWidth(canvas: Canvas) {
  await waitFor(function seeMeasuredGrid() {
    return expect(findFirstPhoto(canvas)).toBeVisible()
  })

  return readWidth(findFirstPhoto(canvas))
}

async function chooseAndAdd({ canvas, userEvent }: PlayStep) {
  await userEvent.click(findFirstPhoto(canvas))
  await userEvent.click(canvas.getByRole('button', { name: readLabel(1) }))
  await expect(canvas.getByText('2 chosen')).toBeVisible()
  await expect(findFirstPhoto(canvas)).toHaveAttribute('aria-pressed', 'true')

  await userEvent.click(canvas.getByRole('button', { name: copy.showcase.add }))
  await expect(canvas.getByText(`${copy.showcase.added}: 2`)).toBeVisible()
}

async function chooseWholeDay({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Choose' }))
  await userEvent.click(
    canvas.getByRole('checkbox', { name: 'Choose all of Sat, 12 June' }),
  )

  await expect(canvas.getByText('14 chosen')).toBeVisible()
}

async function changeSizeWithButtons({ canvas, userEvent }: PlayStep) {
  const widthBefore = await readSettledWidth(canvas)

  await userEvent.click(canvas.getByRole('button', { name: 'Larger photos' }))
  await waitFor(function seeLargerPhoto() {
    const widthAfter = readWidth(findFirstPhoto(canvas))

    return expect(widthAfter).toBeGreaterThan(widthBefore * 1.4)
  })

  await expect(
    canvas.getByRole('button', { name: 'Larger photos' }),
  ).toBeDisabled()
}

async function changeSizeWithTrackpad({ canvas }: PlayStep) {
  const widthBefore = await readSettledWidth(canvas)
  const photo = findFirstPhoto(canvas)
  const { left, top } = photo.getBoundingClientRect()

  for (const deltaY of [20, 20, 20, 20]) {
    await fireEvent.wheel(photo, {
      clientX: left + 20,
      clientY: top + 20,
      ctrlKey: true,
      deltaY,
    })
  }

  await waitFor(function seeSmallerPhoto() {
    const widthAfter = readWidth(findFirstPhoto(canvas))

    return expect(widthAfter).toBeLessThan(widthBefore * 0.7)
  })
}

async function chooseWithKeys({ canvas, userEvent }: PlayStep) {
  findFirstPhoto(canvas).focus()

  await userEvent.keyboard('{Shift>}{ArrowRight}{ArrowRight}{/Shift}')
  await expect(canvas.getByText('3 chosen')).toBeVisible()

  await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}')
  await expect(canvas.getByText('2 chosen')).toBeVisible()
}

export const ChoosesPhotosForABook: Story = {
  play: chooseAndAdd,
}

export const ChoosesAWholeDay: Story = {
  play: chooseWholeDay,
}

export const ButtonsChangeTheSize: Story = {
  play: changeSizeWithButtons,
}

export const TrackpadChangesTheSize: Story = {
  play: changeSizeWithTrackpad,
}

export const KeysChooseARow: Story = {
  play: chooseWithKeys,
}
