import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationNext,
  PaginationNumbered,
  PaginationPrevious,
} from './pagination'

async function rendersTheNavigation() {
  const view = await render(
    <Pagination>
      <PaginationContent>
        <PaginationPrevious>Previous</PaginationPrevious>
        <PaginationLink isActive>2</PaginationLink>
        <PaginationNext>Next</PaginationNext>
      </PaginationContent>
    </Pagination>,
  )
  const navigations = view.root?.queryAll(function findNavigation(node) {
    return node.props['role'] == 'navigation'
  })

  expect(navigations).toHaveLength(1)
  expect(view.getByText('Previous')).toBeTruthy()
  expect(view.getByText('2')).toBeTruthy()
  expect(view.getByText('Next')).toBeTruthy()
}

async function reportsTheNextPage() {
  const onPickPage = vi.fn()
  const view = await render(
    <Text>
      <PaginationNumbered
        currentLabel="2"
        isFramed={false}
        nextLabel="Next"
        onPickPage={onPickPage}
        pageLabels={['1', '2', '3']}
        previousLabel="Previous"
        showsBreak={false}
      />
    </Text>,
  )

  await fireEvent.press(view.getByLabelText('Go to next page'))

  expect(onPickPage).toHaveBeenCalledWith('3')
}

describe('Pagination', function describePagination() {
  test('renders the navigation', rendersTheNavigation)
  test('reports the next page', reportsTheNextPage)
})
