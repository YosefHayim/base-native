import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { expect } from 'storybook/test'
import { Button } from 'touchmade/button'
import { PaginationAdvanced } from 'touchmade/pagination'

const FIVE_PAGES = ['1', '2', '3', '4', '5']
const THREE_PAGES = ['1', '2', '3']

// A list that arrives after the first drawing, and gets shorter by a filter.
function PagesOfAList() {
  const [pageLabels, setPageLabels] = useState<string[]>([])

  return (
    <View>
      <PaginationAdvanced pageLabels={pageLabels} />
      <Button
        label="Load the list"
        onPress={function loadList() {
          setPageLabels(FIVE_PAGES)
        }}
      />
      <Button
        label="Filter the list"
        onPress={function filterList() {
          setPageLabels(THREE_PAGES)
        }}
      />
    </View>
  )
}

const meta = {
  title: 'Pagination of a changing list',
  component: PagesOfAList,
} satisfies Meta<typeof PagesOfAList>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function startsOnTheFirstPage({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByText('Page', { exact: false })).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Load the list' }))

  await expect(canvas.getByText('Page 1 of 5')).toBeVisible()
  await expect(canvas.getByRole('link', { name: '1' })).toHaveAttribute(
    'aria-selected',
    'true',
  )

  await userEvent.click(canvas.getByRole('link', { name: 'Go to next page' }))

  await expect(canvas.getByText('Page 2 of 5')).toBeVisible()
}

async function goesToTheLastPageLeft({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Load the list' }))
  await userEvent.click(canvas.getByRole('link', { name: '5' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Filter the list' }))

  await expect(canvas.getByText('Page 3 of 3')).toBeVisible()
  await expect(canvas.getByRole('link', { name: '3' })).toHaveAttribute(
    'aria-selected',
    'true',
  )

  await userEvent.click(
    canvas.getByRole('link', { name: 'Go to previous page' }),
  )

  await expect(canvas.getByText('Page 2 of 3')).toBeVisible()
}

export const ListThatLoadsLater: Story = {
  play: startsOnTheFirstPage,
}

export const ListThatGetsShorter: Story = {
  play: goesToTheLastPageLeft,
}
