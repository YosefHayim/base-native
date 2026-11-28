import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from './empty'

async function rendersTheEmptyStateCopy() {
  const view = await render(
    <Empty entrance="none">
      <EmptyHeader>
        <EmptyMedia variant="icon">{null}</EmptyMedia>
        <EmptyTitle>No projects</EmptyTitle>
        <EmptyDescription>Create one to get started.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <EmptyTitle>Quick start</EmptyTitle>
      </EmptyContent>
    </Empty>,
  )

  expect(view.getByRole('header', { name: 'No projects' })).toBeTruthy()
  expect(view.getByText('Create one to get started.')).toBeTruthy()
  expect(view.getByText('Quick start')).toBeTruthy()
}

describe('Empty', function describeEmpty() {
  test('renders the empty state copy', rendersTheEmptyStateCopy)
})
