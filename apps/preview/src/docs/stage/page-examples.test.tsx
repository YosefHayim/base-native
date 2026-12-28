import type { ComponentType, PropsWithChildren, ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DirectionProvider } from 'touchmade/direction'
import { expect, test, vi } from 'vitest'

import { cataloguePlaygrounds } from '../catalogue-playgrounds'
import type { Playground } from '../playground-section/playground'
import { ExampleWithSettings } from './example-with-settings'
import { createFirstControl } from './first-control'

interface PageParts {
  showcase: ReactNode
}

const lastPage: PageParts = { showcase: null }

// Only the example of a page is needed here, not the page around it.
vi.mock('../component-page', function replacePage() {
  return {
    ComponentPage: function ComponentPage({ showcase }: PageParts) {
      lastPage.showcase = showcase

      return null
    },
  }
})

function isPage(exported: unknown): exported is ComponentType {
  return typeof exported == 'function'
}

async function readExample(address: string): Promise<ReactNode> {
  const name = address.replace('/components/', '')
  const pageFile: Record<string, unknown> = await import(
    `../../pages/${name}-page.tsx`
  )
  const Page = Object.values(pageFile).find(isPage)

  if (Page == null) {
    throw new Error(`The file of ${address} has no page.`)
  }

  renderToStaticMarkup(<Page />)

  return lastPage.showcase
}

// The tags and the words, without the ids that React makes up.
function readContent(example: ReactNode) {
  const markup = renderToStaticMarkup(
    <DirectionProvider direction="ltr" entrance="none">
      {example}
    </DirectionProvider>,
  )

  return markup.split('<').map(function readTagAndWords(piece) {
    const [tag] = piece.split(' ')
    const words = piece.split('>').at(-1)

    return `${tag} ${words}`
  })
}

function keepSettings() {}

function withSettings(playground: Playground, example: ReactNode) {
  return (
    <ExampleWithSettings
      changedValues={{}}
      firstControl={createFirstControl(keepSettings)}
      playground={playground}
      onChange={keepSettings}
    >
      {example}
    </ExampleWithSettings>
  )
}

function FrameWithFoot({ children }: PropsWithChildren) {
  return (
    <section>
      {children}
      <hr />
    </section>
  )
}

test('an example without keys brings no warning about them', function drawFrame() {
  const warn = vi.spyOn(console, 'error').mockImplementation(keepSettings)
  const playground = cataloguePlaygrounds['/components/button']

  if (playground == null) {
    throw new Error('The button has no settings.')
  }

  renderToStaticMarkup(
    withSettings(
      playground,
      <FrameWithFoot>
        <hr />
        <hr />
      </FrameWithFoot>,
    ),
  )

  expect(warn).not.toHaveBeenCalled()
  warn.mockRestore()
})

const LONGEST_RUN = 300_000

test(
  'every example stays the same until a setting is changed',
  async function compareExamples() {
    const changedPages: string[] = []
    const warn = vi.spyOn(console, 'error').mockImplementation(keepSettings)

    for (const [address, playground] of Object.entries(cataloguePlaygrounds)) {
      if (playground == null) {
        continue
      }

      const example = await readExample(address)
      const contentBefore = readContent(example)
      const contentAfter = readContent(withSettings(playground, example))

      if (contentBefore.join() != contentAfter.join()) {
        changedPages.push(address)
      }
    }

    const keyWarnings = warn.mock.calls.filter(function isAboutKeys([words]) {
      return String(words).includes('unique "key"')
    })

    warn.mockRestore()

    expect(changedPages).toEqual([])
    expect(keyWarnings).toEqual([])
  },
  LONGEST_RUN,
)
