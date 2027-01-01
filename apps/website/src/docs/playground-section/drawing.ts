import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react'

import {
  listImportedNames,
  nameChosenValue,
  type Playground,
  readChosenValue,
  readControlName,
  readSettingChange,
} from './playground'
import {
  createSettingId,
  readSettings,
  type Setting,
  type SettingValues,
} from './settings'

export interface DrawnProps {
  children?: unknown
  [propName: string]: unknown
}

export type DrawnElement = ReactElement<DrawnProps>

type ChangeProps = (element: DrawnElement) => DrawnProps
type ChangeSetting = (settingId: string, nextValue: unknown) => void

export function isElement(node: unknown): node is DrawnElement {
  return isValidElement<DrawnProps>(node)
}

export function listAllSettings(playground: Playground): Setting[] {
  const controlName = readControlName(playground)

  return readSettings({ ...playground, controlName })
}

export function listPanelSettings(playground: Playground): Setting[] {
  const controlName = readControlName(playground)
  const leftOutNames = playground.leavesOut ?? []
  const otherPartSettings = playground.alsoTries ?? []
  const ignoredFirstValues = listIgnoredFirstValues(playground)

  return listAllSettings(playground).filter(function isInPanel(setting) {
    if (setting.kind == null) {
      return false
    }

    if (setting.partName == controlName) {
      const isLeftOut = leftOutNames.includes(setting.name)
      const isIgnored = ignoredFirstValues.includes(setting.name)

      return isLeftOut == false && isIgnored == false
    }

    return otherPartSettings.includes(setting.id)
  })
}

// A control ignores defaultOpen while the app holds open.
function listIgnoredFirstValues(playground: Playground): string[] {
  const firstValueNames: string[] = []

  for (const element of listElements(playground.start)) {
    for (const propValue of Object.values(element.props)) {
      const heldName = readSettingChange(propValue)?.settingName

      if (heldName != null) {
        const firstLetter = heldName.charAt(0).toUpperCase()

        firstValueNames.push(`default${firstLetter}${heldName.slice(1)}`)
      }
    }
  }

  return firstValueNames
}

export function readStartValues(playground: Playground): SettingValues {
  const importedNames = listImportedNames(playground)
  const startValues: Record<string, unknown> = {}

  for (const setting of listAllSettings(playground)) {
    startValues[setting.id] = setting.defaultValue
  }

  // Several parts of one kind share a setting, and the first one shows it.
  for (const element of listElements(playground.start).reverse()) {
    const partName = importedNames.get(element.type)?.name ?? ''

    for (const [propName, propValue] of Object.entries(element.props)) {
      const settingId = createSettingId(partName, propName)

      startValues[settingId] = nameChosenValue(playground, propName, propValue)
    }
  }

  return startValues
}

export function listElements(drawing: ReactNode): DrawnElement[] {
  const elements: DrawnElement[] = []

  function noteElement(element: DrawnElement) {
    elements.push(element)

    return {}
  }

  changeDrawing(drawing, noteElement)

  return elements
}

export function drawWithSettings(
  playground: Playground,
  changedValues: SettingValues,
): ReactNode {
  const importedNames = listImportedNames(playground)
  const settings = listAllSettings(playground)

  function applyChangedValues(element: DrawnElement) {
    const partName = importedNames.get(element.type)?.name
    const changedProps: DrawnProps = {}

    for (const setting of settings) {
      const isChanged = setting.id in changedValues

      if (isChanged && setting.partName == partName) {
        changedProps[setting.name] = readChosenValue(
          playground,
          setting.name,
          changedValues[setting.id],
        )
      }
    }

    return changedProps
  }

  return changeDrawing(playground.start, applyChangedValues)
}

export function connectControls(
  playground: Playground,
  drawing: ReactNode,
  changeSetting: ChangeSetting,
): ReactNode {
  const controlName = readControlName(playground)

  function connectHandlers(element: DrawnElement) {
    const connectedProps: DrawnProps = {}

    for (const [propName, propValue] of Object.entries(element.props)) {
      const change = readSettingChange(propValue)

      if (change != null) {
        const settingId = createSettingId(controlName, change.settingName)

        connectedProps[propName] = function handleChange(nextValue: unknown) {
          if (change.fixedValue != null) {
            changeSetting(settingId, change.fixedValue.value)

            return
          }

          changeSetting(settingId, nextValue)
        }
      }
    }

    return connectedProps
  }

  return changeDrawing(drawing, connectHandlers)
}

function changeDrawing(drawing: ReactNode, changeProps: ChangeProps) {
  if (Array.isArray(drawing)) {
    return Children.map(drawing, function changePiece(piece): ReactNode {
      return changeDrawing(piece, changeProps)
    })
  }

  if (isElement(drawing) == false) {
    return drawing
  }

  const changedProps = changeProps(drawing)

  // Drawings also sit in other props than children, such as an icon.
  for (const [propName, propValue] of Object.entries(drawing.props)) {
    const isChanged = propName in changedProps

    if (isChanged == false && holdsDrawing(propValue)) {
      changedProps[propName] = changeDrawing(propValue, changeProps)
    }
  }

  return cloneElement(drawing, changedProps)
}

function holdsDrawing(propValue: unknown): propValue is ReactNode {
  if (Array.isArray(propValue)) {
    return propValue.some(isElement)
  }

  return isElement(propValue)
}
