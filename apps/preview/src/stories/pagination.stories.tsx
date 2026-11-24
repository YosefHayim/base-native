import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
} from 'base-native/pagination'
import { useState } from 'react'
import { expect } from 'storybook/test'

import copy from '@/copy/pagination.json'
import { PaginationPreview } from '@/pages/pagination-preview'

const meta = {
  title: 'Pagination',
  component: PaginationPreview,
} satisfies Meta<typeof PaginationPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function TurnedPages() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  function showFirstPage() {
    setCurrentPage(copy.pageOne)
  }

  function showSecondPage() {
    setCurrentPage(copy.pageTwo)
  }

  const isFirstPage = currentPage == copy.pageOne
  const isSecondPage = currentPage == copy.pageTwo

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationLink isActive={isFirstPage} onPress={showFirstPage}>
            {copy.pageOne}
          </PaginationLink>
        </PaginationItem>

        <PaginationItem>
          <PaginationLink isActive={isSecondPage} onPress={showSecondPage}>
            {copy.pageTwo}
          </PaginationLink>
        </PaginationItem>

        <PaginationItem>
          <PaginationNext onPress={showSecondPage}>{copy.next}</PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

function showTurnedPages() {
  return <TurnedPages />
}

async function turnToTheNextPage({ canvas, userEvent }: PlayStep) {
  const secondPage = canvas.getByRole('link', { name: copy.pageTwo })
  const nextPage = canvas.getByRole('link', { name: 'Go to next page' })

  await userEvent.click(nextPage)

  const borderWidth = window.getComputedStyle(secondPage).borderTopWidth
  const isOutlined = borderWidth == '1px'

  await expect(isOutlined).toBe(true)
}

export const Composed: Story = {}

export const Turned: Story = {
  render: showTurnedPages,
  play: turnToTheNextPage,
}
