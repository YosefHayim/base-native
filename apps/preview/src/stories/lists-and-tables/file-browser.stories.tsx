import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/file-browser.json'
import { FileBrowserExamples } from '@/examples/lists-and-tables/file-browser-examples'
import { FileBrowserShowcase } from '@/examples/lists-and-tables/file-browser-showcase'

const meta = {
  title: 'File browser',
  component: FileBrowserShowcase,
} satisfies Meta<typeof FileBrowserShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

function showExamples() {
  return <FileBrowserExamples />
}

function startsWith(words: string) {
  return function startsLikeThis(name: string) {
    return name.startsWith(words)
  }
}

function findButton(canvas: Canvas, words: string) {
  return canvas.getByRole('button', { name: startsWith(words) })
}

function findChoice(canvas: Canvas, words: string) {
  return canvas.getByRole('checkbox', { name: startsWith(words) })
}

async function goInAndBack({ canvas, userEvent }: PlayStep) {
  await userEvent.click(findButton(canvas, 'Clients'))
  await userEvent.click(findButton(canvas, 'Café Lume'))
  await expect(findButton(canvas, 'Order 214.pdf')).toBeVisible()

  // The way on top leads over two folders at once, to the one that was left.
  await userEvent.click(canvas.getByRole('button', { name: 'Files' }))
  await waitFor(function hasFocus() {
    expect(findButton(canvas, 'Clients')).toHaveFocus()
  })
}

async function deleteAndBringBack({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Choose files' }))
  await userEvent.click(findChoice(canvas, 'Prices 2027.xlsx'))
  await userEvent.click(findChoice(canvas, 'Studio rules.pdf'))
  await expect(findChoice(canvas, 'Studio rules.pdf')).toBeChecked()

  await userEvent.click(canvas.getByRole('button', { name: copy.delete }))
  await expect(canvas.getByText('2 deleted')).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: startsWith('Prices') }),
  ).toBeNull()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseBringBack }),
  )
  await expect(findButton(canvas, 'Prices 2027.xlsx')).toBeVisible()
}

async function uploadIntoTheOpenFolder({ canvas, userEvent }: PlayStep) {
  await userEvent.click(findButton(canvas, 'Scans'))
  await expect(canvas.getByText('Nothing in here yet')).toBeVisible()

  const [plusButton] = canvas.getAllByRole('button', { name: 'Upload' })

  if (plusButton == null) {
    throw new Error('the upload button is missing')
  }

  await userEvent.click(plusButton)
  await expect(canvas.getByText('Uploading 0%')).toBeVisible()

  await waitFor(
    function hasArrived() {
      expect(findButton(canvas, 'New cups 1.jpg')).toHaveAccessibleName(
        'New cups 1.jpg, 3 MB · Today',
      )
    },
    { timeout: 5000 },
  )
}

async function chooseEverythingBetween({ canvas, userEvent }: PlayStep) {
  await userEvent.keyboard('{Control>}')
  await userEvent.click(findButton(canvas, 'Cups, green.jpg'))
  await userEvent.keyboard('{/Control}{Shift>}')
  await userEvent.click(findChoice(canvas, 'Soup bowl.jpg'))
  await userEvent.keyboard('{/Shift}')

  await expect(findChoice(canvas, 'Order 214.pdf')).toBeChecked()

  await userEvent.keyboard('{Escape}')
  await expect(findButton(canvas, 'Order 214.pdf')).toBeVisible()
}

async function tryAFailedUploadAgain({ canvas, userEvent }: PlayStep) {
  await userEvent.click(findButton(canvas, 'Try again: Long video'))
  await expect(canvas.getByText('Uploading 4%')).toBeVisible()

  await userEvent.click(findButton(canvas, 'Cancel: Long video'))
  await expect(canvas.queryByText('Long video of the kiln.mp4')).toBeNull()
}

export const InAndBack: Story = {
  play: goInAndBack,
}

export const DeletedFilesComeBack: Story = {
  play: deleteAndBringBack,
}

export const UploadLandsInTheOpenFolder: Story = {
  play: uploadIntoTheOpenFolder,
}

export const ShiftChoosesEverythingBetween: Story = {
  render: showExamples,
  play: chooseEverythingBetween,
}

export const FailedUploadIsTriedAgain: Story = {
  render: showExamples,
  play: tryAFailedUploadAgain,
}
