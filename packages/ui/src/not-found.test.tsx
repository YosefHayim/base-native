import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { NotFound } from './not-found'

const copy: Parameters<typeof NotFound>[0] = {
  code: '404',
  homeLabel: 'Go home',
  homeNote: 'Taking you home',
  kind: 'missing',
  message: 'We could not find that page',
  searchButtonLabel: 'Search',
  searchLabel: 'Search this site',
  searchPlaceholder: 'What are you looking for?',
  supportLabel: 'Contact support',
}

async function showsTheErrorCodeAndMessage() {
  const view = await render(<NotFound {...copy} />)

  expect(view.getByText('404')).toBeTruthy()
  expect(view.getByText(copy.message)).toBeTruthy()
  expect(view.getByText(copy.homeLabel)).toBeTruthy()
}

async function showsTheHomeNoteAfterPress() {
  const view = await render(<NotFound {...copy} />)

  expect(view.queryByText(copy.homeNote)).toBeNull()

  await fireEvent.press(view.getByRole('button'))

  expect(view.getByText(copy.homeNote)).toBeTruthy()
}

async function showsTheSearchFormForSearchKind() {
  const view = await render(<NotFound {...copy} kind="search" />)

  expect(view.getByText(copy.searchLabel)).toBeTruthy()
  expect(view.getByText(copy.searchButtonLabel)).toBeTruthy()
  expect(view.queryByText(copy.homeLabel)).toBeNull()
}

describe('NotFound', function describeNotFound() {
  test('shows the error code and message', showsTheErrorCodeAndMessage)
  test('shows the home note after press', showsTheHomeNoteAfterPress)
  test('shows the search form for search kind', showsTheSearchFormForSearchKind)
})
