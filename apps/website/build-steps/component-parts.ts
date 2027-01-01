import { existsSync, readFileSync } from 'node:fs'

import { componentFolders, websiteFolder } from './component-folders.ts'

interface KindOfPart {
  fileName: string
  exportEnding: string
}

// What a component brings along for its page, each in a file of its own.
export const cardPictures = {
  fileName: 'card-picture',
  exportEnding: 'CardPicture',
}

export const playgrounds = {
  fileName: 'playground',
  exportEnding: 'Playground',
}

export const showcases = {
  fileName: 'showcase',
  exportEnding: 'Showcase',
}

export const examples = {
  fileName: 'examples',
  exportEnding: 'Examples',
}

function readExportName(file: string, exportEnding: string) {
  const code = readFileSync(`${websiteFolder}/${file}`, 'utf8')

  const exportLines = code.split('\n').filter(function isExport(line) {
    return line.startsWith('export ')
  })

  const exportNames = exportLines.map(function readThirdWord(line) {
    // "export function ButtonShowcase() {"
    const [, , exportName = ''] = line.replace('(', ' ').split(' ')

    return exportName
  })

  const fittingNames = exportNames.filter(function hasTheEnding(exportName) {
    return exportName.endsWith(exportEnding)
  })

  const [exportName, ...otherNames] = fittingNames

  if (exportName == null || otherNames.length > 0) {
    throw new Error(
      `src/${file} has to export one name that ends with ${exportEnding}.`,
    )
  }

  return exportName
}

export function findPart(kindOfPart: KindOfPart, componentName: string) {
  const { fileName, exportEnding } = kindOfPart
  const component = componentFolders.find(function isIt({ name }) {
    return name == componentName
  })

  if (component == null) {
    return null
  }

  const path = `${component.folder}/${fileName}`

  if (existsSync(`${websiteFolder}/${path}.tsx`) == false) {
    return null
  }

  return {
    importPath: `@/${path}`,
    exportName: readExportName(`${path}.tsx`, exportEnding),
  }
}

export function findNeededPart(kindOfPart: KindOfPart, componentName: string) {
  const part = findPart(kindOfPart, componentName)

  if (part == null) {
    throw new Error(
      `The component ${componentName} needs a file ${kindOfPart.fileName}.tsx in src/components/<group>/${componentName}.`,
    )
  }

  return part
}
