import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import type { PeopleLook } from 'touchmade/people-look'
import { expect, test } from 'vitest'

import { ProfileFlow } from '@/pages/profile-flow'
import { SettingsFlow } from '@/pages/settings-flow'

import { cataloguePlaygrounds } from './catalogue-playgrounds'

interface DescribedProps {
  person: object
}

function WrittenPerson({ person }: DescribedProps) {
  return <p>{Object.values(person).join(' ')}</p>
}

// Writes what the person looks like instead of drawing it.
const writtenPeople: PeopleLook = {
  name: 'written',
  SmallAvatar: WrittenPerson,
  Avatar: WrittenPerson,
  Portrait: WrittenPerson,
  OnCall: WrittenPerson,
}

const writtenDesign = createDesign({ people: writtenPeople })

function writeScreen(screen: ReactNode) {
  return renderToStaticMarkup(
    <DesignProvider design={writtenDesign}>{screen}</DesignProvider>,
  )
}

const pagesWithNoa = [
  '/components/call-screen',
  '/components/conversation-screen',
  '/components/edit-profile-screen',
  '/components/inbox-screen',
  '/components/incoming-call-screen',
  '/components/invite-screen',
  '/components/profile-screen',
  '/components/settings-screen',
  '/components/typing-dots',
  '/components/unlock-screen',
] as const

test.each(pagesWithNoa)(
  '%s shows Noa with the face her app gave her',
  function checkNoa(page) {
    const writtenScreen = writeScreen(cataloguePlaygrounds[page]?.start)

    expect(writtenScreen).toContain('bun darkBrown')
  },
)

test('Noa keeps her face where her profile leads to other screens', function checkFlows() {
  expect(writeScreen(<ProfileFlow startsAt="profile" />)).toContain(
    'bun darkBrown',
  )
  expect(writeScreen(<ProfileFlow startsAt="edit" />)).toContain(
    'bun darkBrown',
  )
  expect(writeScreen(<SettingsFlow />)).toContain('bun darkBrown')
})

test('comments show their writers with the faces their app gave them', function checkWriters() {
  const thread = cataloguePlaygrounds['/components/comment-thread']
  const writtenThread = writeScreen(thread?.start)

  // Noa Peretz and Inês Duarte.
  expect(writtenThread).toContain('curls brown')
  expect(writtenThread).toContain('long darkBrown')
})
