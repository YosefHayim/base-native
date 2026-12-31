import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, posix } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import { findPlaceInGroup, writePackagePath } from './component-copies.ts'
import { findComponentFile } from './component-files.ts'
import { readFirstSettings, writeDesignFile } from './design-file.ts'
import type { Kit } from './kit-code.ts'
import { kitComponents, kitScreens } from './kit-list.ts'
import { writePickedFile } from './picked-file.ts'
import { listRouteFiles } from './route-files.ts'
import { isSameCode } from './same-code.ts'

const sourceDirectory = fileURLToPath(new URL('../src', import.meta.url))
const templateFolder = join(sourceDirectory, 'kit')

export const COMPONENTS_FOLDER = 'components/ui'
const KIT_FOLDER = 'kit'

export const DESIGN_FILE = 'kit/app-design.tsx'
export const PICKED_FILE = 'kit/picked.ts'

interface KitFile {
  path: string
  content: string
  // The list of picks that also holds what was there before.
  isJoined?: boolean
}

export interface KitPlan {
  files: KitFile[]
  componentNames: string[]
  picksWithoutExample: string[]
}

// Where an app keeps the components.
export interface ComponentsOfApp {
  componentsFolder: string
  copiesEveryPart: boolean
}

interface CopiedComponents extends ComponentsOfApp {
  copiedNames: readonly string[]
}

interface KitToPlan extends ComponentsOfApp {
  kit: Kit
  routesFolder: string | null
  isNewApp: boolean
}

// Everything a kit adds to an app, as { path, content }, and the names of the
// components those files need. Nothing is written here.
export function planKitFiles({
  kit,
  routesFolder,
  isNewApp,
  componentsFolder,
  copiesEveryPart,
}: KitToPlan): KitPlan {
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
        componentNames.add(readImportedName(importName))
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
function addTemplates(firstFiles: readonly KitFile[]) {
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

function listImportedKitFiles({ path, content }: KitFile) {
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

function addFileEnding(importedPath: string) {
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

function findTemplate(path: string) {
  return join(templateFolder, path.replace(`${KIT_FOLDER}/`, ''))
}

function readTemplate(path: string) {
  return readFileSync(findTemplate(path), 'utf8')
}

// The kit writes every import with single quotes: from 'touchmade/button'
function listImports(content: string) {
  const partsAfterFrom = content.split(" from '").slice(1)

  return partsAfterFrom.map(function readImportName(part) {
    return part.slice(0, part.indexOf("'"))
  })
}

function isKitComponent(importName: string) {
  return importName.startsWith('touchmade/')
}

// The templates import touchmade/button and #kit/picked. In the app a copied
// component is a file, and every import says the way to it.
function connectImports({ path, content }: KitFile, copies: CopiedComponents) {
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

interface ImportedComponent {
  path: string
  importName: string
  copies: CopiedComponents
}

function findPlaceOfComponent({ path, importName, copies }: ImportedComponent) {
  const name = readImportedName(importName)
  const componentFile = findComponentFile(name, sourceDirectory)
  const wayToComponents = writeWay(path, copies.componentsFolder)

  // The button lies in components/ui/buttons, the group it has in the kit.
  if (copies.copiesEveryPart) {
    const placeInGroup = findPlaceInGroup(componentFile)
    const group = basename(dirname(placeInGroup))

    return `${wayToComponents}/${group}/${name}`
  }

  if (copies.copiedNames.includes(name)) {
    return `${wayToComponents}/${name}`
  }

  return writePackagePath(componentFile)
}

// "touchmade/button" is "button", and "touchmade/parts/screen-insets" is
// "screen-insets".
function readImportedName(importName: string) {
  return posix.basename(importName)
}

// Whether a design file is still what the command wrote, for whatever code.
export function isUntouchedDesign(
  designContent: string,
  copies: ComponentsOfApp,
) {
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

function writeWay(path: string, folder: string) {
  const way = posix.relative(posix.dirname(path), folder)

  if (way.startsWith('.')) {
    return way
  }

  return `./${way}`
}

const MY_KIT_FILE = `import type { ScreenInsets } from 'touchmade/parts/screen-insets'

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
