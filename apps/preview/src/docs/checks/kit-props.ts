import ts from 'typescript'

import kitPackage from '../../../../../packages/ui/package.json' with {
  type: 'json',
}
import { appFolder } from './list-type-problems'

const kitFolder = ts.sys.resolvePath(`${appFolder}/../../packages/ui`)
const configPath = `${appFolder}/tsconfig.json`

// Names that the older types of React Native lack.
const olderTypesFile = `${kitFolder}/src/device/older-react-native.d.ts`

export interface KitProp {
  name: string
  // In every form of a component that has several, such as one day or a range.
  isRequired: boolean
  // False for a prop that a component only takes over from React Native.
  isWrittenInKit: boolean
}

// "words" are the texts of a screen, and "other" is a hook or a plain type.
export interface KitPart {
  importPath: string
  type: 'component' | 'words' | 'other'
  props: readonly KitProp[]
}

// Everything that an app can import, under the name it imports.
export type KitParts = ReadonlyMap<string, KitPart>

// A few names have one file for phones and one for the web, with the same props.
type PublishedFile = string | { 'react-native': string }

export function readKitParts(): KitParts {
  const files = listPublishedFiles()
  const program = createKitProgram(files)
  const typeChecker = program.getTypeChecker()
  const kitParts = new Map<string, KitPart>()

  for (const { importPath, fileName } of files) {
    const sourceFile = program.getSourceFile(fileName)

    if (sourceFile == null) {
      throw new Error(`TypeScript can't read ${fileName}.`)
    }

    const module = typeChecker.getSymbolAtLocation(sourceFile)

    if (module == null) {
      continue
    }

    for (const exported of typeChecker.getExportsOfModule(module)) {
      // A second file can pass a component on, or have a type of the same name,
      // such as SettingsGroup. The component of the first file is the one meant.
      if (kitParts.get(exported.name)?.type == 'component') {
        continue
      }

      const part = readPart(exported, typeChecker)

      kitParts.set(exported.name, { importPath, ...part })
    }
  }

  return kitParts
}

function listPublishedFiles() {
  const publishedFiles: [string, PublishedFile][] = Object.entries(
    kitPackage.exports,
  )

  const importedFiles = publishedFiles.filter(function isImported([name]) {
    const isPiece = name.startsWith('./parts/') || name.includes('*')
    const isWholeKit = name == '.'

    return isPiece == false && isWholeKit == false
  })

  return importedFiles.map(function readPaths([name, publishedFile]) {
    const pathInKit = readFileForPhones(publishedFile)

    return {
      importPath: name.replace('.', 'touchmade'),
      fileName: pathInKit.replace('.', kitFolder),
    }
  })
}

function readFileForPhones(publishedFile: PublishedFile) {
  if (typeof publishedFile == 'string') {
    return publishedFile
  }

  return publishedFile['react-native']
}

function createKitProgram(files: readonly { fileName: string }[]) {
  const config = ts.getParsedCommandLineOfConfigFile(
    configPath,
    { noEmit: true },
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic() {} },
  )

  const fileNames = files.map(function readFileName(file) {
    return file.fileName
  })

  return ts.createProgram([...fileNames, olderTypesFile], config?.options ?? {})
}

function readPart(
  exported: ts.Symbol,
  typeChecker: ts.TypeChecker,
): Omit<KitPart, 'importPath'> {
  const declared = findDeclaration(exported, typeChecker)
  const declaredType = typeChecker.getDeclaredTypeOfSymbol(declared)
  const valueType = typeChecker.getTypeOfSymbol(declared)
  const [callSignature] = valueType.getCallSignatures()

  if (callSignature != null && startsWithCapital(exported.name)) {
    const [propsParameter] = callSignature.parameters

    if (propsParameter == null) {
      return { type: 'component', props: [] }
    }

    const propsType = typeChecker.getTypeOfSymbol(propsParameter)

    return { type: 'component', props: listProps(propsType, typeChecker) }
  }

  if (callSignature == null && exported.name.endsWith('Words')) {
    return { type: 'words', props: listProps(declaredType, typeChecker) }
  }

  return { type: 'other', props: [] }
}

// "export { MenuItem as DropdownMenuItem }" only points at the real one.
function findDeclaration(exported: ts.Symbol, typeChecker: ts.TypeChecker) {
  const canBeAlias = exported.declarations?.some(ts.isExportSpecifier) ?? false

  if (canBeAlias) {
    return typeChecker.getAliasedSymbol(exported)
  }

  return exported
}

function startsWithCapital(name: string) {
  const firstLetter = name.charAt(0)

  return firstLetter != firstLetter.toLowerCase()
}

function listProps(propsType: ts.Type, typeChecker: ts.TypeChecker) {
  const forms = listForms(propsType)
  const props = new Map<string, KitProp>()

  const propsOfForms = forms.map(function readForm(form) {
    return typeChecker.getPropertiesOfType(form)
  })

  for (const prop of propsOfForms.flat()) {
    const isRequired = propsOfForms.every(function needsProp(propsOfForm) {
      return propsOfForm.some(function isNeeded(propOfForm) {
        return propOfForm.name == prop.name && isOptional(propOfForm) == false
      })
    })

    const isWrittenInKit = prop.declarations?.some(isInKit) ?? false

    props.set(prop.name, { name: prop.name, isRequired, isWrittenInKit })
  }

  return [...props.values()]
}

function listForms(propsType: ts.Type) {
  if (propsType.isUnion()) {
    return propsType.types
  }

  return [propsType]
}

// TypeScript adds up many yes-or-no answers in one number. Each answer is worth
// twice the one before it, so an odd count of this one means yes.
function isOptional(prop: ts.Symbol) {
  const countOfAnswer = Math.floor(prop.flags / ts.SymbolFlags.Optional)

  return countOfAnswer % 2 == 1
}

function isInKit(declaration: ts.Declaration) {
  const { fileName } = declaration.getSourceFile()

  return fileName.includes('/node_modules/') == false
}
