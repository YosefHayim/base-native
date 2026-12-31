import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

import { writePackagePath } from './component-copies.mjs'
import { findComponentFile } from './component-files.mjs'
import { readFirstSettings, writeDesignFile } from './design-file.mjs'
import { kitComponents, kitScreens } from './kit-list.mjs'
import { writePickedFile } from './picked-file.mjs'
import { listRouteFiles } from './route-files.mjs'
import { isSameCode } from './same-code.mjs'

const sourceDirectory = fileURLToPath(new URL('../src', import.meta.url))
const templateFolder = join(sourceDirectory, 'kit')

export const COMPONENTS_FOLDER = 'components/ui'
const KIT_FOLDER = 'kit'

export const DESIGN_FILE = 'kit/app-design.tsx'
export const PICKED_FILE = 'kit/picked.ts'

/**
 * @import { Kit } from './kit-code.mjs'
 */

/**
 * @typedef {object} KitFile
 * @property {string} path
 * @property {string} content
 * @property {boolean} [isJoined] The list of picks that also holds what was
 *   there before.
 */

/**
 * @typedef {object} KitPlan
 * @property {KitFile[]} files
 * @property {string[]} componentNames
 * @property {string[]} picksWithoutExample
 */

/**
 * Where an app keeps the components.
 *
 * @typedef {object} ComponentsOfApp
 * @property {string} componentsFolder
 * @property {boolean} copiesEveryPart
 */

/**
 * @typedef {ComponentsOfApp & { copiedNames: readonly string[] }} CopiedComponents
 */

// Everything a kit adds to an app, as { path, content }, and the names of the
// components those files need. Nothing is written here.
/**
 * @param {object} planned
 * @param {Kit} planned.kit
 * @param {string | null} planned.routesFolder
 * @param {boolean} planned.isNewApp
 * @param {string} planned.componentsFolder
 * @param {boolean} planned.copiesEveryPart
 * @returns {KitPlan}
 */
export function planKitFiles({
  kit,
  routesFolder,
  isNewApp,
  componentsFolder,
  copiesEveryPart,
}) {
  const files = [
    { path: DESIGN_FILE, content: writeDesignFile(kit.settings) },
    { path: PICKED_FILE, content: writePickedFile(kit.picks) },
  ]

  if (routesFolder == null) {
    files.push({ path: 'kit/my-kit.tsx', content: MY_KIT_FILE })
  } else {
    files.push(...listRouteFiles({ routesFolder, isNewApp }))
  }

  const everyFile = addTemplates(files)
  const componentNames = new Set(kit.picks)

  // Otherwise the rest comes from the package.
  if (copiesEveryPart) {
    for (const { content } of everyFile) {
      for (const importName of listImports(content).filter(isKitComponent)) {
        componentNames.add(importName.replace('touchmade/', ''))
      }
    }
  }

  const copies = {
    componentsFolder,
    copiesEveryPart,
    copiedNames: [...componentNames],
  }

  return {
    files: everyFile.map(function connectFile(file) {
      return connectImports(file, copies)
    }),
    componentNames: [...componentNames],
    // Any component can stand in a code, but not all of them have an example.
    picksWithoutExample: kit.picks.filter(function hasNoExample(name) {
      return [...kitComponents, ...kitScreens].every(
        function isAnother(choice) {
          return choice.name != name
        },
      )
    }),
  }
}

// The files of the kit import each other, and each one is added once.
/** @param {readonly KitFile[]} firstFiles */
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

/** @param {KitFile} file */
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

/** @param {string} importedPath */
function addFileEnding(importedPath) {
  // The command writes these two itself, so they are no template.
  if (importedPath == 'kit/picked') {
    return PICKED_FILE
  }

  if (importedPath == 'kit/app-design') {
    return DESIGN_FILE
  }

  if (existsSync(findTemplate(`${importedPath}.tsx`))) {
    return `${importedPath}.tsx`
  }

  return `${importedPath}.ts`
}

/** @param {string} path */
function findTemplate(path) {
  return join(templateFolder, path.replace(`${KIT_FOLDER}/`, ''))
}

/** @param {string} path */
function readTemplate(path) {
  return readFileSync(findTemplate(path), 'utf8')
}

// The kit writes every import with single quotes: from 'touchmade/button'
/** @param {string} content */
function listImports(content) {
  const partsAfterFrom = content.split(" from '").slice(1)

  return partsAfterFrom.map(function readImportName(part) {
    return part.slice(0, part.indexOf("'"))
  })
}

/** @param {string} importName */
function isKitComponent(importName) {
  return importName.startsWith('touchmade/')
}

// The templates import touchmade/button and #kit/picked. In the app a copied
// component is a file, and every import says the way to it.
/**
 * @param {KitFile} file
 * @param {CopiedComponents} copies
 */
function connectImports({ path, content }, copies) {
  const kitFolder = writeWay(path, KIT_FOLDER)
  let connectedContent = content.replaceAll(
    " from '#kit/",
    ` from '${kitFolder}/`,
  )

  for (const importName of listImports(content).filter(isKitComponent)) {
    const place = findPlaceOfComponent({ path, importName, copies })

    connectedContent = connectedContent.replace(
      ` from '${importName}'`,
      ` from '${place}'`,
    )
  }

  return { path, content: connectedContent }
}

/**
 * @param {object} imported
 * @param {string} imported.path
 * @param {string} imported.importName
 * @param {CopiedComponents} imported.copies
 */
function findPlaceOfComponent({ path, importName, copies }) {
  const name = importName.replace('touchmade/', '')
  const wayToComponents = writeWay(path, copies.componentsFolder)

  // The button lies in components/ui/buttons, like in the kit.
  if (copies.copiesEveryPart) {
    const componentFile = findComponentFile(name, sourceDirectory)
    const folder = basename(dirname(componentFile))

    return `${wayToComponents}/${folder}/${name}`
  }

  if (copies.copiedNames.includes(name)) {
    return `${wayToComponents}/${name}`
  }

  return writePackagePath(name)
}

// Whether a design file is still what the command wrote, for whatever code.
/**
 * @param {string} designContent
 * @param {ComponentsOfApp} copies
 */
export function isUntouchedDesign(designContent, copies) {
  const firstSettings = readFirstSettings(designContent)

  if (firstSettings == null) {
    return false
  }

  const firstFile = connectImports(
    { path: DESIGN_FILE, content: writeDesignFile(firstSettings) },
    { ...copies, copiedNames: [] },
  )

  return isSameCode(designContent, firstFile.content)
}

/**
 * @param {string} path
 * @param {string} folder
 */
function writeWay(path, folder) {
  const way = posix.relative(posix.dirname(path), folder)

  if (way.startsWith('.')) {
    return way
  }

  return `./${way}`
}

const MY_KIT_FILE = `import type { ScreenInsets } from 'touchmade/screen-insets'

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
