import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, spyOn } from 'storybook/test'
import { DetailList } from 'touchmade/detail-list'

import copy from '@/copy/detail-list.json'
import { DetailListExamples } from '@/examples/lists-and-tables/detail-list-examples'

const meta = {
  title: 'Detail list',
  component: DetailListExamples,
} satisfies Meta<typeof DetailListExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const LONG_ADDRESS = 'Praterstraße 38, staircase 2, door 14, 1020 Vienna'
const wideStyle = { width: 680 }
const narrowStyle = { width: 300 }

function showWide() {
  return <DetailList details={copy.contactDetails} style={wideStyle} />
}

function showNarrow() {
  return <DetailList details={copy.orderDetails} style={narrowStyle} />
}

function catchCopies() {
  spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
}

async function copyPhoneNumber({ canvas, userEvent }: PlayStep) {
  const phone = canvas.getByRole('button', { name: 'Phone, +39 02 5550 1428' })

  await userEvent.click(phone)

  await expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
    '+390255501428',
  )
  await expect(phone).toHaveTextContent('Copied')
  await expect(phone).toHaveTextContent('+39 02 5550 1428')

  // The email and the phone copy. The missing birthday has nothing to copy.
  await expect(canvas.getAllByRole('button')).toHaveLength(2)
  await expect(canvas.getByText('Not set')).toBeVisible()
}

async function standInTwoColumns({ canvas }: PlayStep) {
  const first = canvas.getByText('Name').getBoundingClientRect()
  const fourth = canvas.getByText('Phone').getBoundingClientRect()

  await expect(fourth.top).toBe(first.top)
  await expect(fourth.left).toBeGreaterThan(first.left)
}

async function putLongValueBelow({ canvas }: PlayStep) {
  const shortLabel = canvas.getByText('Ordered').getBoundingClientRect()
  const shortValue = canvas.getByText('March 9, 2027').getBoundingClientRect()
  const longLabel = canvas.getByText('Address').getBoundingClientRect()
  const longValue = canvas.getByText(LONG_ADDRESS).getBoundingClientRect()

  await expect(shortValue.top).toBe(shortLabel.top)
  await expect(longValue.top).toBeGreaterThanOrEqual(longLabel.bottom)
  await expect(longValue.left).toBe(longLabel.left)
}

export const APressCopiesTheUsableValue: Story = {
  beforeEach: catchCopies,
  render: showWide,
  play: copyPhoneNumber,
}

export const WidePlaceShowsTwoColumns: Story = {
  render: showWide,
  play: standInTwoColumns,
}

export const LongValueGoesBelowItsLabel: Story = {
  render: showNarrow,
  play: putLongValueBelow,
}
