import { existsSync, readdirSync, readFileSync } from 'node:fs'

import { componentGroups } from '../src/docs/catalogue/component-groups.ts'
import {
  cardPictures,
  examples,
  findNeededPart,
  findPart,
  playgrounds,
  showcases,
  websiteFolder,
} from './component-parts.ts'

// How a written file imports a part of a component.
interface PartImport {
  exportName: string
  importPath: string
}

export interface WrittenFile {
  file: string
  code: string
}

const pagesFolder = `${websiteFolder}/app/(docs)/components`
const catalogueFolder = `${websiteFolder}/docs/catalogue`

const LIST_MARK = '// Written by `pnpm --filter preview facts`, never by hand.'

// A page without this line was written by hand, so it stays as it is.
const PAGE_MARK =
  '// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.'

// Confetti has no settings to try: an app fires it from its own code.
const COMPONENTS_WITHOUT_PLAYGROUND = ['confetti']

const LONGEST_LINE = 80

export function listComponentNames() {
  return componentGroups.flatMap(function listNamesOfGroup({ components }) {
    return components.map(function readName({ href }) {
      return href.replace('/components/', '')
    })
  })
}

function writeImport({ exportName, importPath }: PartImport) {
  return `import { ${exportName} } from '${importPath}'`
}

function writeLoader(
  componentName: string,
  { exportName, importPath }: PartImport,
) {
  return [
    `  async '/components/${componentName}'() {`,
    `    return (await import('${importPath}')).${exportName}`,
    '  },',
  ].join('\n')
}

function writeCardPictures(componentNames: readonly string[]) {
  const imports = componentNames.map(function writeOwnImport(componentName) {
    const cardPicture = findNeededPart(cardPictures, componentName)

    return writeImport(cardPicture)
  })

  const entries = componentNames.map(function writeEntry(componentName) {
    const { exportName } = findNeededPart(cardPictures, componentName)

    return `  '/components/${componentName}': ${exportName},`
  })

  return [
    LIST_MARK,
    "import type { ComponentType } from 'react'",
    ...imports,
    "import type { CatalogueHref } from './component-groups'",
    '',
    'export const catalogueCardPictures: Record<CatalogueHref, ComponentType> = {',
    ...entries,
    '}',
    '',
  ].join('\n')
}

function writeCardPictureLoaders(componentNames: readonly string[]) {
  const loaders = componentNames.map(function writeOwnLoader(componentName) {
    const cardPicture = findNeededPart(cardPictures, componentName)

    return writeLoader(componentName, cardPicture)
  })

  return [
    LIST_MARK,
    "import type { ComponentType } from 'react'",
    "import type { CatalogueHref } from './component-groups'",
    '',
    'type LoadCardPicture = () => Promise<ComponentType>',
    '',
    '// Each card picture is a file of its own, so a page loads only the ones it shows.',
    'export const sampleLoaders: Record<CatalogueHref, LoadCardPicture> = {',
    ...loaders,
    '}',
    '',
  ].join('\n')
}

function writePlaygrounds(componentNames: readonly string[]) {
  const namesWithPlayground = componentNames.filter(
    function hasSettings(componentName) {
      return COMPONENTS_WITHOUT_PLAYGROUND.includes(componentName) == false
    },
  )

  const imports = namesWithPlayground.map(
    function writeOwnImport(componentName) {
      const playground = findNeededPart(playgrounds, componentName)

      return writeImport(playground)
    },
  )

  const entries = componentNames.map(function writeEntry(componentName) {
    if (COMPONENTS_WITHOUT_PLAYGROUND.includes(componentName)) {
      return `  '/components/${componentName}': null,`
    }

    const { exportName } = findNeededPart(playgrounds, componentName)

    return `  '/components/${componentName}': ${exportName},`
  })

  return [
    LIST_MARK,
    "import type { Playground } from '@/docs/playground-section/playground'",
    ...imports,
    "import type { CatalogueHref } from './component-groups'",
    '',
    '// A component without settings to try has none.',
    'type CataloguePlaygrounds = Readonly<Record<CatalogueHref, Playground | null>>',
    '',
    '// For the tests, which go through all of them. A page imports only its own.',
    'export const cataloguePlaygrounds: CataloguePlaygrounds = {',
    ...entries,
    '}',
    '',
  ].join('\n')
}

// The wall of the front page shows the showcase of a component, which can be
// played with. A component without one shows its card picture there.
function writeWallLoaders(componentNames: readonly string[]) {
  const loaders: string[] = []

  for (const componentName of componentNames) {
    const showcase = findPart(showcases, componentName)

    if (showcase != null) {
      loaders.push(writeLoader(componentName, showcase))
    }
  }

  return [
    LIST_MARK,
    "import type { ComponentType } from 'react'",
    '',
    'export const showcaseLoaders: Record<string, () => Promise<ComponentType>> = {',
    ...loaders,
    '}',
    '',
  ].join('\n')
}

// A component page shows "When to use" and "Questions" only when the words of the
// component have them. The words of the prompt suggestions have "answers" too,
// those of an assistant, so "When to use" counts only with its goodFor text.
function writeAnswerProps(componentName: string) {
  const copyFile = `${websiteFolder}/copy/${componentName}.json`
  const copyText = readFileSync(copyFile, 'utf8')
  const copy: { answers?: { goodFor?: unknown }; askedQuestions?: unknown } =
    JSON.parse(copyText)

  let answerProps = ''

  if (copy.answers?.goodFor != null) {
    answerProps += '\n      answers={copy.answers}'
  }

  if (copy.askedQuestions != null) {
    answerProps += '\n      askedQuestions={copy.askedQuestions}'
  }

  return answerProps
}

// On one line when it fits, as Biome wants it.
function writeMetadata(componentName: string) {
  const href = `/components/${componentName}`
  const oneLine = `  return writeControlMetadata(copy.title, '${href}', copy.description)`

  if (oneLine.length <= LONGEST_LINE) {
    return oneLine
  }

  return `  return writeControlMetadata(
    copy.title,
    '${href}',
    copy.description,
  )`
}

function writePage(componentName: string) {
  const playground = findNeededPart(playgrounds, componentName)
  const showcase = findNeededPart(showcases, componentName)
  const example = findNeededPart(examples, componentName)
  const pageName = example.exportName.replace(examples.exportEnding, 'Page')

  const answerProps = writeAnswerProps(componentName)

  return `${PAGE_MARK}
import copy from '@/copy/${componentName}.json'
import { ComponentPage } from '@/docs/component-page/component-page'
${writeImport(playground)}
import { writeControlMetadata } from '@/docs/shell/page-metadata'
${writeImport(example)}
${writeImport(showcase)}

export function generateMetadata() {
${writeMetadata(componentName)}
}

export default function ${pageName}() {
  return (
    <ComponentPage${answerProps}
      description={copy.description}
      playground={${playground.exportName}}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<${showcase.exportName} />}
      title={copy.title}
    >
      <${example.exportName} />
    </ComponentPage>
  )
}
`
}

function isWrittenByHand(pageFile: string) {
  if (existsSync(pageFile) == false) {
    return false
  }

  return readFileSync(pageFile, 'utf8').startsWith(PAGE_MARK) == false
}

export function writePages(componentNames: readonly string[]) {
  const pages: WrittenFile[] = []

  for (const componentName of componentNames) {
    const file = `${pagesFolder}/${componentName}.tsx`

    if (isWrittenByHand(file)) {
      continue
    }

    // A whole screen stands in a phone of its own, and its page lists its words.
    if (componentName.endsWith('-screen')) {
      throw new Error(
        `Write the page of ${componentName} by hand, like sign-in-screen.tsx in src/app/(docs)/components.`,
      )
    }

    pages.push({ file, code: writePage(componentName) })
  }

  return pages
}

export function writeCatalogueFiles(componentNames: readonly string[]) {
  // In the order of the alphabet, so two branches that each add a component
  // rarely change the same place.
  const sortedNames = [...componentNames].sort()

  return [
    {
      file: `${catalogueFolder}/catalogue-card-pictures.ts`,
      code: writeCardPictures(sortedNames),
    },
    {
      file: `${catalogueFolder}/card-picture-loaders.ts`,
      code: writeCardPictureLoaders(sortedNames),
    },
    {
      file: `${catalogueFolder}/catalogue-playgrounds.ts`,
      code: writePlaygrounds(sortedNames),
    },
    {
      file: `${websiteFolder}/front-page/wall-loaders.ts`,
      code: writeWallLoaders(sortedNames),
    },
    ...writePages(sortedNames),
  ]
}

// The written pages of components that are no longer in the list.
export function listLeftoverPages(componentNames: readonly string[]) {
  const leftoverPages: string[] = []

  for (const fileName of readdirSync(pagesFolder)) {
    const componentName = fileName.replace('.tsx', '')
    const file = `${pagesFolder}/${fileName}`

    if (componentNames.includes(componentName) || isWrittenByHand(file)) {
      continue
    }

    leftoverPages.push(file)
  }

  return leftoverPages
}
