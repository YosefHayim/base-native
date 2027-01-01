import type { ApiRow } from '@/docs/component-page/api-parts'
import type { KitParts, KitProp } from './kit-props'

export interface PropsTable {
  // Such as "confirm-slider", the name of its file with words.
  pageName: string
  // Where the page imports its component from, and the first name it imports.
  importPath: string
  mainPart: string
  rows: readonly ApiRow[]
}

interface PropRow {
  partName: string
  propName: string
  isRequired: boolean
}

// Some parts take these from another part of the kit, never from an app.
const propsForTheKitItself = [
  // StatusButton, ConfirmButton and CountButton are built around a Button.
  'Button blocked',
  'Button onRefusedPress',
  'Button renderFace',
  'Button mark',
  // TaskToHour lets events leave the day.
  'DayAgenda gapId',
  'DayAgenda focusedId',
  'DayAgenda onEventCarry',
]

// Their tables say "takes everything that Button takes" and list only the rest.
const builtAround: Readonly<Record<string, string>> = {
  StatusButton: 'Button',
  ConfirmButton: 'StatusButton',
  CountButton: 'Button',
}

// ShareSheet draws it by itself.
const partsNobodyPlaces = ['SharePanel']

// Explanations that stand in a table without being about a part.
const rowsWithoutAPart = ['Around it', 'The list of open apps']

// Every prop whose table says something else than the code of the component.
export function listPropDifferences(
  table: PropsTable,
  kitParts: KitParts,
): string[] {
  const rows = listPropRows(table, kitParts)

  const differences = [
    ...listWrongRows(rows, kitParts),
    ...listMissingProps(rows, kitParts),
    ...listMissingParts(table, rows, kitParts),
  ]

  return differences.map(function addPage(difference) {
    return `${table.pageName}: ${difference}`
  })
}

// "TabsTrigger value" is a part and its prop, "value" a prop of the main part.
function listPropRows(table: PropsTable, kitParts: KitParts): PropRow[] {
  const describingRows = table.rows.filter(function describesAPart(row) {
    return rowsWithoutAPart.includes(row.name) == false
  })

  const propRows = describingRows.map(function readRow(row) {
    const words = row.name.split(' ')
    const propName = words.at(-1) ?? row.name
    let partName = table.mainPart

    if (words.length > 1) {
      partName = words[0] ?? table.mainPart
    }

    return { partName, propName, isRequired: row.isRequired }
  })

  return propRows.filter(function isAboutAProp({ partName, propName }) {
    // A table also explains functions and types, such as useParallax, and what
    // is inside of another prop, such as menu.onActionPress.
    const isOwnExport = kitParts.has(propName)
    const isInsideAnother = propName.includes('.') || partName.includes('.')
    const isOtherPart = kitParts.get(partName)?.type == 'other'

    return (
      isOwnExport == false && isInsideAnother == false && isOtherPart == false
    )
  })
}

function listWrongRows(rows: readonly PropRow[], kitParts: KitParts) {
  const differences: string[] = []

  for (const { partName, propName, isRequired } of rows) {
    const part = kitParts.get(partName)

    const prop = part?.props.find(function hasName({ name }) {
      return name == propName
    })

    if (prop == null) {
      differences.push(`${partName} has no ${propName} in the code.`)
      continue
    }

    // An app replaces only the words it wants.
    const isNeeded = prop.isRequired && part?.type == 'component'

    if (isNeeded && isRequired == false) {
      differences.push(`${partName} needs ${propName}, say so in the table.`)
    }

    if (isNeeded == false && isRequired) {
      differences.push(`${partName} works without ${propName}.`)
    }
  }

  return differences
}

function listMissingProps(rows: readonly PropRow[], kitParts: KitParts) {
  const differences: string[] = []

  const partNames = rows.map(function readPartName(row) {
    return row.partName
  })

  for (const partName of new Set(partNames)) {
    const props = kitParts.get(partName)?.props ?? []
    const innerPart = kitParts.get(builtAround[partName] ?? '')

    for (const prop of props) {
      const hasRow = rows.some(function isAboutIt(row) {
        return row.partName == partName && row.propName == prop.name
      })

      const isOfInnerPart = innerPart?.props.some(function hasName({ name }) {
        return name == prop.name
      })

      if (hasRow || isOfInnerPart) {
        continue
      }

      if (belongsInTable(partName, prop)) {
        differences.push(`${partName} has ${prop.name}, add it to the table.`)
      }
    }
  }

  return differences
}

function belongsInTable(partName: string, prop: KitProp) {
  const isForTheKit = propsForTheKitItself.includes(`${partName} ${prop.name}`)

  return prop.isWrittenInKit && isForTheKit == false
}

function listMissingParts(
  table: PropsTable,
  rows: readonly PropRow[],
  kitParts: KitParts,
) {
  const partsWithProps = [...kitParts].filter(function takesProps([, part]) {
    const isOnThisPage = part.importPath == table.importPath

    return isOnThisPage && part.type == 'component' && part.props.length > 0
  })

  const missingParts = partsWithProps.filter(function isMissing([partName]) {
    const hasRow = rows.some(function isAboutIt(row) {
      return row.partName == partName
    })

    return hasRow == false && partsNobodyPlaces.includes(partName) == false
  })

  return missingParts.map(function describePart([partName]) {
    return `${partName} isn't in the table.`
  })
}
