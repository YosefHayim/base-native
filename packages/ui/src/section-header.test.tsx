import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { SectionHeader } from './section-header'

const copy: Parameters<typeof SectionHeader>[0] = {
  actions: [],
  layout: 'buttons',
  requiredMark: null,
  search: null,
  supporting: 'Keep the workspace tidy',
  tabs: null,
  title: 'Team members',
}

async function rendersTheTitleAndAction() {
  const onPress = vi.fn()
  const view = await render(
    <SectionHeader
      {...copy}
      actions={[{ id: 'invite', label: 'Invite', onPress, variant: 'primary' }]}
    />,
  )

  expect(view.getByText('Team members')).toBeTruthy()
  expect(view.getByText('Keep the workspace tidy')).toBeTruthy()

  await fireEvent.press(view.getByRole('button'))

  expect(onPress).toHaveBeenCalledTimes(1)
}

async function showsTheRequiredMarkForLabelLayout() {
  const view = await render(
    <SectionHeader {...copy} actions={[]} layout="label" requiredMark="*" />,
  )

  expect(view.getByText('Team members')).toBeTruthy()
  expect(view.getByText('*')).toBeTruthy()
}

describe('SectionHeader', function describeSectionHeader() {
  test('renders the title and action', rendersTheTitleAndAction)
  test(
    'shows the required mark for label layout',
    showsTheRequiredMarkForLabelLayout,
  )
})
