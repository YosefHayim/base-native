import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const websiteFolder = fileURLToPath(new URL('../src', import.meta.url))

interface KindOfPart {
  folder: string
  files: string[]
  fileEnding: string
  exportEnding: string
}

function listFiles(folder: string) {
  return readdirSync(`${websiteFolder}/${folder}`, {
    recursive: true,
    encoding: 'utf8',
  })
}

const exampleFiles = listFiles('examples')

// What a component brings along for its page, each in a file of its own.
export const cardPictures = {
  folder: 'docs/card-pictures',
  files: listFiles('docs/card-pictures'),
  fileEnding: '-card-picture.tsx',
  exportEnding: 'CardPicture',
}

export const playgrounds = {
  folder: 'docs/playgrounds',
  files: listFiles('docs/playgrounds'),
  fileEnding: '.tsx',
  exportEnding: 'Playground',
}

export const showcases = {
  folder: 'examples',
  files: exampleFiles,
  fileEnding: '-showcase.tsx',
  exportEnding: 'Showcase',
}

export const examples = {
  folder: 'examples',
  files: exampleFiles,
  fileEnding: '-examples.tsx',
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

// Each file lies in the folder of its kind of component, such as
// "buttons/button-showcase.tsx" for the button.
export function findPart(kindOfPart: KindOfPart, componentName: string) {
  const { folder, files, fileEnding, exportEnding } = kindOfPart
  const fileName = `${componentName}${fileEnding}`

  const matchingFiles = files.filter(function isOfComponent(file) {
    return file.endsWith(`/${fileName}`)
  })

  if (matchingFiles.length == 0) {
    return null
  }

  if (matchingFiles.length > 1) {
    throw new Error(`src/${folder} has more than one ${fileName}.`)
  }

  const file = `${folder}/${matchingFiles[0]}`

  return {
    importPath: `@/${file.replace('.tsx', '')}`,
    exportName: readExportName(file, exportEnding),
  }
}

export function findNeededPart(kindOfPart: KindOfPart, componentName: string) {
  const part = findPart(kindOfPart, componentName)

  if (part == null) {
    const { folder, fileEnding } = kindOfPart

    throw new Error(
      `The component ${componentName} needs a file ${componentName}${fileEnding} in a folder of src/${folder}.`,
    )
  }

  return part
}
