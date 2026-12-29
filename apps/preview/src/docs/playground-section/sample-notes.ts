import type { ReactNode } from 'react'

import { type DrawnProps, listAllSettings, listElements } from './drawing'
import {
  type ImportedName,
  listImportedNames,
  type Playground,
  readControlName,
  readSettingChange,
} from './playground'
import type { Setting } from './settings'
import { indentLines } from './written-text'

const LONGEST_LINE = 80
const TYPE_KEYWORD = 'type '

// What stands above the JSX in the sample, noted while the JSX is written.
export interface SampleNotes {
  playground: Playground
  controlName: string
  controlPath: string
  controlProps: DrawnProps
  settings: readonly Setting[]
  knownNames: ReadonlyMap<unknown, ImportedName>
  stateNames: readonly string[]
  importedNames: Map<string, Set<string>>
  handlerBodies: Map<string, string[]>
  dataNames: Map<object, string>
  dataBlocks: string[]
}

export function createSampleNotes(
  playground: Playground,
  drawing: ReactNode,
): SampleNotes {
  const knownNames = listImportedNames(playground)

  const control = listElements(drawing).find(function isTheControl(element) {
    return element.type == playground.control
  })

  return {
    playground,
    controlName: readControlName(playground),
    controlPath: knownNames.get(playground.control)?.path ?? '',
    controlProps: control?.props ?? {},
    settings: listAllSettings(playground),
    knownNames,
    stateNames: listStateNames(drawing),
    importedNames: new Map(),
    handlerBodies: new Map(),
    dataNames: new Map(),
    dataBlocks: [],
  }
}

function listStateNames(drawing: ReactNode): string[] {
  const stateNames = new Set<string>()

  for (const element of listElements(drawing)) {
    for (const propValue of Object.values(element.props)) {
      const change = readSettingChange(propValue)

      if (change != null) {
        stateNames.add(change.settingName)
      }
    }
  }

  return [...stateNames]
}

export function noteImport(notes: SampleNotes, path: string, name: string) {
  const names = notes.importedNames.get(path) ?? new Set()

  names.add(name)
  notes.importedNames.set(path, names)
}

// "PricingTerm[]", "PricingTerm<Plan>[]" and "PricingTerm | null" import
// PricingTerm. "string[]" imports nothing.
export function writeTypeOf(notes: SampleNotes, settingName: string) {
  const writtenType = notes.playground.dataTypes?.[settingName]

  if (writtenType == null) {
    return null
  }

  const [firstType = ''] = writtenType.split(' | ')
  const [oneType = ''] = firstType.split('[')
  const [typeName = ''] = oneType.split('<')
  const firstLetter = typeName.charAt(0)
  const isBuiltIntoTypeScript = firstLetter == firstLetter.toLowerCase()

  if (isBuiltIntoTypeScript == false) {
    noteImport(notes, notes.controlPath, `${TYPE_KEYWORD}${typeName}`)
  }

  return writtenType
}

export function nameData(notes: SampleNotes, propName: string) {
  const takenNames = [...notes.dataNames.values()]

  if (takenNames.includes(propName)) {
    return `${propName}${takenNames.length + 1}`
  }

  return propName
}

export function nameSetter(stateName: string) {
  return `set${stateName.charAt(0).toUpperCase()}${stateName.slice(1)}`
}

export function writeImports(notes: SampleNotes): string {
  const paths = [...notes.importedNames.keys()].sort()

  const importLines = paths.map(function writeImport(path) {
    const names = [...(notes.importedNames.get(path) ?? [])]
    const sortedNames = names.sort(compareImportedNames)
    const shortImport = `import { ${sortedNames.join(', ')} } from '${path}'`

    if (shortImport.length <= LONGEST_LINE) {
      return shortImport
    }

    const nameLines = sortedNames.map(function endWithComma(name) {
      return `${name},`
    })

    return ['import {', ...indentLines(nameLines), `} from '${path}'`].join(
      '\n',
    )
  })

  return importLines.join('\n')
}

function compareImportedNames(oneName: string, otherName: string) {
  const oneWord = oneName.replace(TYPE_KEYWORD, '')
  const otherWord = otherName.replace(TYPE_KEYWORD, '')

  return oneWord.localeCompare(otherWord)
}

export function writeHandlers(notes: SampleNotes): string[] {
  const handlers = [...notes.handlerBodies]

  return handlers.map(function writeHandler([handlerName, bodyLines]) {
    if (bodyLines.length == 0) {
      return `function ${handlerName}() {}`
    }

    const lines = [
      `function ${handlerName}() {`,
      ...indentLines(bodyLines),
      '}',
    ]

    return lines.join('\n')
  })
}
