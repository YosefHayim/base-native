import { existsSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

import { writeDesignFile } from './design-file.mjs'
import { kitComponents, kitScreens } from './kit-list.mjs'
import { listRouteFiles } from './route-files.mjs'

const templateFolder = fileURLToPath(new URL('../kit', import.meta.url))

const COMPONENTS_FOLDER = 'components/ui'
const KIT_FOLDER = 'kit'

// Everything a kit adds to an app, as { path, content }, and the names of the
// components those files need. Nothing is written here.
export function planKitFiles({ kit, routesFolder, isNewApp }) {
  const pickedComponents = kitComponents.filter(isPicked)
  const pickedScreens = kitScreens.filter(isPicked)

  function isPicked({ name }) {
    return kit.picks.includes(name)
  }

  const files = [
    { path: 'kit/app-design.tsx', content: writeDesignFile(kit.settings) },
    {
      path: 'kit/picked.ts',
      content: writePickedFile({ pickedComponents, pickedScreens }),
    },
  ]

  if (routesFolder == null) {
    files.push({ path: 'kit/my-kit.tsx', content: MY_KIT_FILE })
  } else {
    files.push(...listRouteFiles({ routesFolder, isNewApp }))
  }

  const everyFile = addTemplates(files)

  const neededNames = everyFile.flatMap(function listNeeded({ content }) {
    return listImports(content)
      .filter(isKitComponent)
      .map(function dropPackage(importName) {
        return importName.replace('touchmade/', '')
      })
  })

  return {
    files: everyFile.map(connectImports),
    componentNames: [...new Set([...kit.picks, ...neededNames])],
    // Any component can stand in a code, but not all of them have an example.
    picksWithoutExample: kit.picks.filter(function hasNoExample(name) {
      return [...pickedComponents, ...pickedScreens].every(
        function isAnother(picked) {
          return picked.name != name
        },
      )
    }),
  }
}

// The files of the kit import each other, and each one is added once.
function addTemplates(firstFiles) {
  const files = [...firstFiles]

  // Files that are added on the way are visited too.
  for (const file of files) {
    for (const importedPath of listImportedKitFiles(file)) {
      const isThere = files.some(function hasSamePath({ path }) {
        return path == importedPath
      })

      if (isThere == false) {
        files.push({ path: importedPath, content: readTemplate(importedPath) })
      }
    }
  }

  return files
}

function listImportedKitFiles({ path, content }) {
  return listImports(content)
    .map(function readPath(importName) {
      if (importName.startsWith('#kit/')) {
        return importName.replace('#', '')
      }

      if (importName.startsWith('.')) {
        return posix.join(posix.dirname(path), importName)
      }

      return null
    })
    .filter(function isInKit(importedPath) {
      return importedPath != null
    })
    .map(addFileEnding)
}

function addFileEnding(importedPath) {
  // The command writes these two itself, so they are no template.
  if (importedPath == 'kit/picked') {
    return 'kit/picked.ts'
  }

  if (importedPath == 'kit/app-design') {
    return 'kit/app-design.tsx'
  }

  if (existsSync(findTemplate(`${importedPath}.tsx`))) {
    return `${importedPath}.tsx`
  }

  return `${importedPath}.ts`
}

function findTemplate(path) {
  return join(templateFolder, path.replace(`${KIT_FOLDER}/`, ''))
}

function readTemplate(path) {
  return readFileSync(findTemplate(path), 'utf8')
}

// The kit writes every import with single quotes: from 'touchmade/button'
function listImports(content) {
  const partsAfterFrom = content.split(" from '").slice(1)

  return partsAfterFrom.map(function readImportName(part) {
    return part.slice(0, part.indexOf("'"))
  })
}

function isKitComponent(importName) {
  return importName.startsWith('touchmade/')
}

// The templates import touchmade/button and #kit/picked. In the app these are
// files, and every import says the way to them.
function connectImports({ path, content }) {
  const componentsFolder = writeWay(path, COMPONENTS_FOLDER)
  const kitFolder = writeWay(path, KIT_FOLDER)

  return {
    path,
    content: content
      .replaceAll(" from 'touchmade/", ` from '${componentsFolder}/`)
      .replaceAll(" from '#kit/", ` from '${kitFolder}/`),
  }
}

function writeWay(path, folder) {
  const way = posix.relative(posix.dirname(path), folder)

  if (way.startsWith('.')) {
    return way
  }

  return `./${way}`
}

function writePickedFile({ pickedComponents, pickedScreens }) {
  const pieces = pickedComponents.map(function describePiece({ name }) {
    return { name, component: `${writeComponentName(name)}Piece` }
  })
  const screens = pickedScreens.map(function describeScreen({ name, title }) {
    const shortName = name.replace('-screen', '')

    return { name, title, component: `${writeComponentName(shortName)}Page` }
  })

  const pieceImports = pieces.map(function writeImport({ name, component }) {
    return `import { ${component} } from './pieces/${name}'`
  })
  const screenImports = screens.map(function writeImport({ name, component }) {
    return `import { ${component} } from './screens/${name}'`
  })
  const pieceLines = pieces.map(function writeLine({ name, component }) {
    return `  { name: '${name}', Piece: ${component} },`
  })
  const screenLines = screens.map(function writeLine(screen) {
    return `  { name: '${screen.name}', title: '${screen.title}', Screen: ${screen.component} },`
  })

  return [
    "import type { KitPiece, KitScreen } from './kit-types'",
    ...pieceImports,
    ...screenImports,
    '',
    '// What you picked, in the order of the first screen.',
    ...writeList('export const pieces: KitPiece[] =', pieceLines),
    '',
    ...writeList('export const screens: KitScreen[] =', screenLines),
    '',
  ].join('\n')
}

function writeList(start, lines) {
  if (lines.length == 0) {
    return [`${start} []`]
  }

  return [`${start} [`, ...lines, ']']
}

// order-summary becomes OrderSummary.
function writeComponentName(name) {
  return name
    .split('-')
    .map(function writeCapital(word) {
      return `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`
    })
    .join('')
}

const MY_KIT_FILE = `import type { ScreenInsets } from 'touchmade/screen-frame'

import { AppDesign } from './app-design'
import { KitApp } from './kit-app'
import { pieces, screens } from './picked'

interface MyKitProps {
  // How much of the screen the camera and the home bar cover, if you know it.
  insets?: ScreenInsets
}

// Show it anywhere in your app: <MyKit />
export function MyKit({ insets = { top: 0, bottom: 0 } }: MyKitProps) {
  return (
    <AppDesign>
      <KitApp insets={insets} pieces={pieces} screens={screens} />
    </AppDesign>
  )
}
`
