import { Fragment, type ReactNode } from 'react'

import { type DrawnElement, isElement } from './drawing'
import {
  nameSample,
  type Playground,
  readSettingChange,
  readWrittenHandler,
} from './playground'
import {
  createSampleNotes,
  nameData,
  nameSetter,
  noteImport,
  type SampleNotes,
  writeHandlers,
  writeImports,
  writeTypeOf,
} from './sample-notes'
import { createSettingId } from './settings'
import {
  INDENT,
  indentLines,
  writeFieldName,
  writeGroup,
  writeJsxText,
  writeQuotedText,
  writeStringAttribute,
} from './written-text'

const ROOM_IN_RETURN = 76
const LONGEST_SHORT_RETURN = 71
const LONGEST_INLINE_DATA = 40

interface PropToWrite {
  name: string
  value: unknown
  place: number
}

interface DataToName {
  settingName: string
  value: unknown
  dataName: string
}

export function writeCodeSample(playground: Playground, drawing: ReactNode) {
  const notes = createSampleNotes(playground, drawing)
  const drawingLines = writeChildren(drawing, notes, ROOM_IN_RETURN)
  const stateLines = notes.stateNames.map(function writeOneState(stateName) {
    return writeState(stateName, notes)
  })

  const bodyBlocks = [...writeHandlers(notes), writeReturn(drawingLines)]

  if (stateLines.length > 0) {
    noteImport(notes, 'react', 'useState')
    bodyBlocks.unshift(stateLines.join('\n'))
  }

  const bodyLines = bodyBlocks.join('\n\n').split('\n')

  const componentLines = [
    `export function ${nameSample(playground)}() {`,
    ...indentLines(bodyLines),
    '}',
  ]

  const component = componentLines.join('\n')
  const blocks = [writeImports(notes), ...notes.dataBlocks, component]
  const lines = blocks.join('\n\n').split('\n')

  const trimmedLines = lines.map(function trimLine(line) {
    return line.trimEnd()
  })

  return trimmedLines.join('\n')
}

function writeReturn(drawingLines: string[]) {
  const [firstLine = ''] = drawingLines

  if (drawingLines.length == 1 && firstLine.length <= LONGEST_SHORT_RETURN) {
    return `return ${firstLine}`
  }

  return ['return (', ...indentLines(drawingLines), ')'].join('\n')
}

function writeState(stateName: string, notes: SampleNotes) {
  const statePair = `const [${stateName}, ${nameSetter(stateName)}]`
  const writtenValue = writeHeldValue(notes, {
    settingName: stateName,
    value: notes.controlProps[stateName],
    dataName: nameMoment('start', stateName),
  })
  const stateType = writeTypeOf(notes, stateName)

  if (stateType == null) {
    return `${statePair} = useState(${writtenValue})`
  }

  return `${statePair} = useState<${stateType}>(${writtenValue})`
}

// A long list gets a name above the component, so the state stays one line.
function writeHeldValue(notes: SampleNotes, data: DataToName) {
  const { value } = data
  const lines = writeValue(value, notes, LONGEST_INLINE_DATA)

  if (Array.isArray(value) && lines.length > 1) {
    return writeDataName(notes, data)
  }

  return writeValue(value, notes, Infinity).join('')
}

function nameMoment(moment: 'start' | 'next', settingName: string) {
  return `${moment}${settingName.charAt(0).toUpperCase()}${settingName.slice(1)}`
}

function writeChildren(
  children: unknown,
  notes: SampleNotes,
  room: number,
): string[] {
  if (children == null || typeof children == 'boolean') {
    return []
  }

  if (Array.isArray(children)) {
    const lines: string[] = []

    for (const child of children) {
      lines.push(...writeChildren(child, notes, room))
    }

    return lines
  }

  if (isElement(children)) {
    return writeElement(children, notes, room)
  }

  if (typeof children == 'string') {
    return writeJsxText(children, room)
  }

  if (typeof children == 'number') {
    return [`{${children}}`]
  }

  throw new Error('A playground can only show words and controls as children.')
}

function writeElement(
  element: DrawnElement,
  notes: SampleNotes,
  room: number,
): string[] {
  const { name, tag } = readPart(element, notes)
  const attributes = writeAttributes(element, notes, name)
  const childRoom = room - INDENT
  const children = writeChildren(element.props.children, notes, childRoom)

  const shortTag = [`<${tag}`, ...attributes].join(' ')
  const attributeLines = attributes.join('\n').split('\n')
  const longTag = [`<${tag}`, ...indentLines(attributeLines)]

  const hasLongAttribute = attributes.some(function isLong(attribute) {
    return attribute.includes('\n')
  })

  if (children.length == 0) {
    const closedTag = `${shortTag} />`

    if (closedTag.length <= room && hasLongAttribute == false) {
      return [closedTag]
    }

    return [...longTag, '/>']
  }

  const closingTag = `</${tag}>`
  const openTag = `${shortTag}>`

  if (openTag.length > room || hasLongAttribute) {
    return [...longTag, '>', ...indentLines(children), closingTag]
  }

  const shortElement = `${openTag}${children.join('')}${closingTag}`
  const isShortText = children.length == 1 && shortElement.length <= room

  if (isShortText && holdsElement(element) == false) {
    return [shortElement]
  }

  return [openTag, ...indentLines(children), closingTag]
}

function holdsElement(element: DrawnElement) {
  const children = [element.props.children].flat()

  return children.some(isElement)
}

function readPart(element: DrawnElement, notes: SampleNotes) {
  if (element.type == Fragment) {
    return { name: '', tag: '' }
  }

  const importedName = notes.knownNames.get(element.type)

  if (importedName == null) {
    throw new Error('A part on the stage is missing in the playground imports.')
  }

  noteImport(notes, importedName.path, importedName.importedAs)

  return importedName
}

function writeAttributes(
  element: DrawnElement,
  notes: SampleNotes,
  partName: string,
): string[] {
  const propsToWrite: PropToWrite[] = []

  for (const [name, value] of Object.entries(element.props)) {
    const settingId = createSettingId(partName, name)

    const place = notes.settings.findIndex(function hasId(setting) {
      return setting.id == settingId
    })

    const setting = notes.settings[place]
    const isOptional = setting?.isRequired == false
    const isLeftAtDefault = isOptional && value == setting.defaultValue
    const isUnset = value == undefined && value !== null
    const canBeLeftOut = isUnset || isLeftAtDefault
    const isHeld = isHeldByTheApp(name, partName, notes)

    if (name != 'children' && (isHeld || canBeLeftOut == false)) {
      propsToWrite.push({ name, value, place })
    }
  }

  const sortedProps = propsToWrite.sort(function compareRows(one, other) {
    return one.place - other.place
  })

  return sortedProps.map(function writeProp(prop) {
    if (isHeldByTheApp(prop.name, partName, notes)) {
      return `${prop.name}={${prop.name}}`
    }

    return writeAttribute(prop, notes)
  })
}

function isHeldByTheApp(
  settingName: string,
  partName: string,
  notes: SampleNotes,
) {
  return partName == notes.controlName && notes.stateNames.includes(settingName)
}

function writeAttribute({ name, value }: PropToWrite, notes: SampleNotes) {
  if (value === true) {
    return name
  }

  if (typeof value == 'string') {
    return writeStringAttribute(name, value)
  }

  if (typeof value == 'function') {
    return `${name}={${writeHandlerName(name, value, notes)}}`
  }

  const importedValue = notes.knownNames.get(value)

  if (typeof value == 'object' && importedValue != null) {
    noteImport(notes, importedValue.path, importedValue.importedAs)

    return `${name}={${importedValue.tag}}`
  }

  const [firstLine = '', ...otherLines] = writeValue(
    value,
    notes,
    LONGEST_INLINE_DATA,
  )

  if (otherLines.length == 0) {
    return `${name}={${firstLine}}`
  }

  if (isElement(value)) {
    const elementLines = indentLines([firstLine, ...otherLines])

    return [`${name}={`, ...elementLines, '}'].join('\n')
  }

  // TypeScript only accepts 'center' as an alignment when it stands in the JSX.
  if (name == 'style') {
    const styleLines = [firstLine, ...otherLines].join('\n')

    return `${name}={${styleLines}}`
  }

  const usedName = writeDataName(notes, {
    settingName: name,
    value,
    dataName: name,
  })

  return `${name}={${usedName}}`
}

function writeHandlerName(
  propName: string,
  handler: unknown,
  notes: SampleNotes,
) {
  const change = readSettingChange(handler)
  const writtenHandler = readWrittenHandler(handler)

  if (writtenHandler != null) {
    const usedName = notes.knownNames.get(writtenHandler.uses)

    if (usedName == null) {
      throw new Error('What a press uses is missing in the playground imports.')
    }

    noteImport(notes, usedName.path, usedName.importedAs)
    notes.handlerBodies.set(writtenHandler.handlerName, [writtenHandler.line])

    return writtenHandler.handlerName
  }

  if (change == null) {
    const eventName = propName.replace('on', '')
    const handlerName = `handle${eventName}`

    notes.handlerBodies.set(handlerName, [])

    return handlerName
  }

  const setterName = nameSetter(change.settingName)

  if (change.fixedValue == null) {
    return setterName
  }

  const { value, handlerName } = change.fixedValue
  const writtenValue = writeHeldValue(notes, {
    settingName: change.settingName,
    value,
    dataName: nameMoment('next', change.settingName),
  })

  notes.handlerBodies.set(handlerName, [`${setterName}(${writtenValue})`])

  return handlerName
}

// Long data stands above the component, so the JSX stays short to read.
function writeDataName(
  notes: SampleNotes,
  { settingName, value, dataName: wantedName }: DataToName,
) {
  if (typeof value != 'object' || value == null) {
    return wantedName
  }

  const knownName = notes.dataNames.get(value)

  if (knownName != null) {
    return knownName
  }

  const dataName = nameData(notes, wantedName)
  const dataType = writeTypeOf(notes, settingName)
  const dataLines = writeValue(value, notes, ROOM_IN_RETURN)
  const writtenData = dataLines.join('\n')

  notes.dataNames.set(value, dataName)

  if (dataType == null) {
    notes.dataBlocks.push(`const ${dataName} = ${writtenData}`)
  } else {
    notes.dataBlocks.push(`const ${dataName}: ${dataType} = ${writtenData}`)
  }

  return dataName
}

function writeValue(
  value: unknown,
  notes: SampleNotes,
  room: number,
): string[] {
  if (typeof value == 'string') {
    return [writeQuotedText(value)]
  }

  if (typeof value == 'function') {
    throw new Error('A playground can not write a function inside its data.')
  }

  if (value instanceof Date) {
    if (notes.playground.writesDatesInUtc) {
      const moment = value.toISOString().replace('.000Z', 'Z')

      return [`new Date('${moment}')`]
    }

    const day = [value.getFullYear(), value.getMonth(), value.getDate()]
    const time = [value.getHours(), value.getMinutes()]

    if (value.getHours() == 0 && value.getMinutes() == 0) {
      return [`new Date(${day.join(', ')})`]
    }

    return [`new Date(${[...day, ...time].join(', ')})`]
  }

  if (isElement(value)) {
    return writeElement(value, notes, room)
  }

  if (Array.isArray(value)) {
    const pieces = value.map(function writeListed(listedValue) {
      return writeValue(listedValue, notes, room - INDENT)
    })

    const mustBreak = value.length > 1 && value.every(hasSeveralFields)

    return writeGroup({ open: '[', close: ']', pieces, mustBreak }, room)
  }

  if (typeof value == 'object' && value != null) {
    const pieces = writeFields(value, notes, room - INDENT)

    return writeGroup({ open: '{', close: '}', pieces, mustBreak: false }, room)
  }

  return [String(value)]
}

function hasSeveralFields(listedValue: unknown) {
  if (typeof listedValue != 'object' || listedValue == null) {
    return false
  }

  return Object.keys(listedValue).length > 1
}

function writeFields(record: object, notes: SampleNotes, room: number) {
  const pieces: string[][] = []

  for (const [fieldName, fieldValue] of Object.entries(record)) {
    if (fieldValue !== undefined) {
      const fieldStart = `${writeFieldName(fieldName)}: `
      const fieldRoom = room - fieldStart.length
      const [firstLine, ...otherLines] = writeValue(
        fieldValue,
        notes,
        fieldRoom,
      )

      pieces.push([`${fieldStart}${firstLine}`, ...otherLines])
    }
  }

  return pieces
}
