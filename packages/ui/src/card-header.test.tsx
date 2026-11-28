import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { CardHeader } from './card-header'

function renderHeader(
  picture: null | {
    fallbackLetters: string
    imageAddress: string
    imageLabel: string
  },
) {
  return render(
    <CardHeader
      badgeLabel="Team"
      menuActions={[]}
      overflowLabel="More"
      picture={picture}
      primaryLabel="Invite"
      secondaryLabel="Share"
      supporting="Design group"
      title="Workspace"
    />,
  )
}

async function showsTheIdentityAndActions() {
  const view = await renderHeader(null)

  expect(view.getByText('Workspace')).toBeTruthy()
  expect(view.getByText('Design group')).toBeTruthy()
  expect(view.getByText('Team')).toBeTruthy()
  expect(view.getByText('Invite')).toBeTruthy()
  expect(view.getByText('Share')).toBeTruthy()
}

async function labelsThePicture() {
  const view = await renderHeader({
    fallbackLetters: 'WS',
    imageAddress: 'https://example.test/workspace.png',
    imageLabel: 'Workspace avatar',
  })

  expect(view.getByLabelText('Workspace avatar')).toBeTruthy()
  expect(view.getByText('WS')).toBeTruthy()
}

describe('CardHeader', function describeCardHeader() {
  test('shows the identity and actions', showsTheIdentityAndActions)
  test('labels the picture', labelsThePicture)
})
