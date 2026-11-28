import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { PageHeader } from './page-header'

const copy: Parameters<typeof PageHeader>[0] = {
  crumbs: [
    { id: 'home', label: 'Home' },
    { id: 'docs', label: 'Docs' },
  ],
  layout: 'simple',
  picture: null,
  primaryLabel: 'New document',
  secondaryLabel: 'Back',
  supporting: 'Everything your team wrote',
  title: 'Documentation',
}

async function rendersTheTitleAndCrumbs() {
  const view = await render(<PageHeader {...copy} />)

  expect(view.getByText('Documentation')).toBeTruthy()
  expect(view.getByText('Everything your team wrote')).toBeTruthy()
  expect(view.getByText('Home')).toBeTruthy()
  expect(view.getByText('Docs')).toBeTruthy()
}

async function rendersBothActions() {
  const view = await render(<PageHeader {...copy} />)
  const buttons = view.getAllByRole('button')

  expect(buttons).toHaveLength(2)
  expect(view.getByText('Back')).toBeTruthy()
  expect(view.getByText('New document')).toBeTruthy()
}

describe('PageHeader', function describePageHeader() {
  test('renders the title and crumbs', rendersTheTitleAndCrumbs)
  test('renders both actions', rendersBothActions)
})
