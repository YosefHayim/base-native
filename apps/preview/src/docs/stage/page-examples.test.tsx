import type { ComponentType, PropsWithChildren, ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DirectionProvider } from 'touchmade/direction'
import { expect, test, vi } from 'vitest'

import { cataloguePlaygrounds } from '../catalogue-playgrounds'
import type { Playground } from '../playground-section/playground'
import { ExampleWithSettings } from './example-with-settings'
import { createFirstControl } from './first-control'

interface PageParts {
  playground: Playground | null
  showcase: ReactNode
}

const lastPage: PageParts = { playground: null, showcase: null }

// Only the example of a page is needed here, not the page around it.
vi.mock('../component-page', function replacePage() {
  return {
    ComponentPage: function ComponentPage({ playground, showcase }: PageParts) {
      lastPage.playground = playground
      lastPage.showcase = showcase

      return null
    },
  }
})

const drawnAsWebsiteParts = new Set<unknown>()

class WatchedKitParts extends Set<unknown> {
  override has(part: unknown) {
    const isKnown = super.has(part)

    if (isKnown == false) {
      drawnAsWebsiteParts.add(part)
    }

    return isKnown
  }
}

vi.mock('./kit-parts', async function watchKitParts(importOriginal) {
  const kitParts = await importOriginal<typeof import('./kit-parts')>()

  return {
    listKitParts: function listWatchedParts(playground: Playground) {
      return new WatchedKitParts(kitParts.listKitParts(playground))
    },
  }
})

function nameKitParts() {
  const namesByPart = new Map<unknown, string>()

  for (const playground of Object.values(cataloguePlaygrounds)) {
    for (const parts of Object.values(playground?.importsByPath ?? {})) {
      for (const [name, part] of Object.entries(parts)) {
        namesByPart.set(part, name)
      }
    }
  }

  return namesByPart
}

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

test(
  'every page hands over its own playground, which knows the kit parts of its example',
  async function findUnknownParts() {
    const namesByPart = nameKitParts()
    const wrongPages: string[] = []
    const unknownParts: string[] = []

    for (const [address, playground] of Object.entries(cataloguePlaygrounds)) {
      const example = await readExample(address)

      if (lastPage.playground != playground) {
        wrongPages.push(address)
      }

      if (playground == null) {
        continue
      }

      drawnAsWebsiteParts.clear()
      readContent(withSettings(playground, example))

      for (const part of drawnAsWebsiteParts) {
        const kitName = namesByPart.get(part)

        if (kitName != null) {
          unknownParts.push(`${address}: ${kitName}`)
        }
      }
    }

    expect(wrongPages).toEqual([])
    expect(unknownParts).toEqual([])
  },
  LONGEST_RUN,
)
