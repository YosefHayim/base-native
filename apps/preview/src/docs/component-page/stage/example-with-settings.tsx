import {
  cloneElement,
  createContext,
  createElement,
  type ReactNode,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
} from 'react'

import {
  type DrawnElement,
  type DrawnProps,
  isElement,
  listPanelSettings,
} from '@/docs/playground-section/drawing'
import {
  type ImportedName,
  listImportedNames,
  type Playground,
  readChosenValue,
  readControlName,
} from '@/docs/playground-section/playground'
import {
  createSettingId,
  type Setting,
  type SettingValues,
  writeMountKey,
} from '@/docs/playground-section/settings'
import type { FirstControl } from './first-control'
import { type HeldSetting, listHeldSettings } from './held-settings'
import { listKitParts } from './kit-parts'

interface ExampleWithSettingsProps {
  playground: Playground
  changedValues: SettingValues
  firstControl: FirstControl
  onChange: (settingId: string, nextValue: unknown) => void
  children: ReactNode
}

interface ExampleSettings extends Omit<ExampleWithSettingsProps, 'children'> {
  settingsPlan: SettingsPlan
}

const ExampleSettingsContext = createContext<ExampleSettings | null>(null)

// Settings change the example that already stands on the stage. It is never
// swapped for another one, so nothing in it starts over.
export function ExampleWithSettings({
  playground,
  changedValues,
  firstControl,
  onChange,
  children,
}: ExampleWithSettingsProps) {
  const settingsPlan = useMemo(
    function planOnce() {
      return planSettings(playground)
    },
    [playground],
  )

  return (
    <ExampleSettingsContext
      value={{
        playground,
        changedValues,
        firstControl,
        onChange,
        settingsPlan,
      }}
    >
      <WholeExample>{children}</WholeExample>
    </ExampleSettingsContext>
  )
}

interface SettingsPlan {
  playgroundParts: ReadonlyMap<unknown, ImportedName>
  kitParts: ReadonlySet<unknown>
  controlName: string
  panelSettings: readonly Setting[]
  heldSettings: readonly HeldSetting[]
  // Only its own words and its own state belong to one control. How it looks is
  // the same for all of them.
  namesForOneControl: readonly string[]
  unchangedMountKey: string
}

function planSettings(playground: Playground): SettingsPlan {
  const panelSettings = listPanelSettings(playground)
  const heldSettings = listHeldSettings(playground)

  const settingsForOneControl = panelSettings.filter(function belongsToOne({
    name,
    kind,
    isRequired,
  }) {
    const isHeld = heldSettings.some(function holdsIt({ settingName }) {
      return settingName == name
    })

    return kind?.type == 'words' || isHeld || isRequired
  })

  return {
    playgroundParts: listImportedNames(playground),
    kitParts: listKitParts(playground),
    controlName: readControlName(playground),
    panelSettings,
    heldSettings,
    namesForOneControl: settingsForOneControl.map(function readName(setting) {
      return setting.name
    }),
    unchangedMountKey: writeMountKey(panelSettings, {}),
  }
}

function WholeExample({ children }: { children: ReactNode }) {
  return useAdjustedDrawing(children)
}

type DrawPart = (props: DrawnProps) => ReactNode

interface AdjustedPartProps extends DrawnProps {
  drawPart: DrawPart
}

// The control mostly stands inside a part that was written for its page. This
// draws that part, and reaches the control in what it returns.
function AdjustedPart({ drawPart, ...partProps }: AdjustedPartProps) {
  return useAdjustedDrawing(drawPart(partProps))
}

const partNumbers = new WeakMap<DrawPart, number>()
let lastPartNumber = 0

// Two different parts can follow each other in the same place. Each one has to
// start with its own state.
function readPartNumber(drawPart: DrawPart) {
  const knownNumber = partNumbers.get(drawPart)

  if (knownNumber != null) {
    return knownNumber
  }

  lastPartNumber += 1
  partNumbers.set(drawPart, lastPartNumber)

  return lastPartNumber
}

function isWrittenForThisWebsite(
  part: unknown,
  kitParts: ReadonlySet<unknown>,
): part is DrawPart {
  if (typeof part != 'function') {
    return false
  }

  const isClass = part.prototype?.isReactComponent != null

  return isClass == false && kitParts.has(part) == false
}

function useAdjustedDrawing(drawing: ReactNode): ReactNode {
  const settings = useContext(ExampleSettingsContext)
  const partId = useId()

  if (settings == null) {
    throw new Error('This part needs an ExampleWithSettings around it.')
  }

  const { firstControl } = settings
  const firstPartId = useSyncExternalStore(
    firstControl.follow,
    firstControl.readPartId,
    firstControl.readPartId,
  )

  const adjusted = adjustDrawing({
    drawing,
    settings,
    hasFirstControl: firstPartId == null || firstPartId == partId,
  })
  const controlOfPart = adjusted.controls[0]

  useLayoutEffect(function tellFirstControl() {
    if (controlOfPart != null) {
      firstControl.claim(partId, controlOfPart)
    }
  })

  useLayoutEffect(
    function leaveWithControl() {
      return function release() {
        firstControl.release(partId)
      }
    },
    [firstControl, partId],
  )

  return adjusted.drawing
}

interface DrawingToAdjust {
  drawing: ReactNode
  settings: ExampleSettings
  hasFirstControl: boolean
}

function adjustDrawing({
  drawing,
  settings,
  hasFirstControl,
}: DrawingToAdjust) {
  const { playground, changedValues, onChange, settingsPlan } = settings
  const { playgroundParts, kitParts, controlName, panelSettings } = settingsPlan
  const { heldSettings, namesForOneControl } = settingsPlan
  const controls: DrawnElement[] = []

  const mountKey = writeMountKey(panelSettings, changedValues)
  const startsOver = mountKey != settingsPlan.unchangedMountKey

  function readChangedProps(element: DrawnElement, isFirst: boolean) {
    const partName = playgroundParts.get(element.type)?.name
    const changedProps: DrawnProps = {}

    for (const setting of panelSettings) {
      const isChanged = setting.id in changedValues
      const isForOthers =
        isFirst == false && namesForOneControl.includes(setting.name)

      if (isChanged && setting.partName == partName && isForOthers == false) {
        changedProps[setting.name] = readChosenValue(
          playground,
          setting.name,
          changedValues[setting.id],
        )
      }
    }

    return changedProps
  }

  // A value that the settings hold still changes when somebody uses the control.
  function connectHeldSetting(held: HeldSetting, element: DrawnElement) {
    const settingId = createSettingId(controlName, held.settingName)
    const ownHandler = element.props[held.handlerName]

    if (settingId in changedValues == false) {
      return {}
    }

    return {
      [held.handlerName]: function changeBoth(nextValue: unknown) {
        if (typeof ownHandler == 'function') {
          ownHandler(nextValue)
        }

        onChange(settingId, held.pickValue(nextValue))
      },
    }
  }

  function adjustControl(element: DrawnElement) {
    controls.push(element)

    const isFirst = hasFirstControl && controls.length == 1
    const changedProps = readChangedProps(element, isFirst)

    if (isFirst) {
      for (const held of heldSettings) {
        Object.assign(changedProps, connectHeldSetting(held, element))
      }
    }

    return changedProps
  }

  function adjustElement(element: DrawnElement, position: number) {
    const ownKey = element.key ?? position

    if (isWrittenForThisWebsite(element.type, kitParts)) {
      const partNumber = readPartNumber(element.type)

      return (
        <AdjustedPart
          {...element.props}
          key={`${ownKey} ${partNumber}`}
          drawPart={element.type}
        />
      )
    }

    const isControl = element.type == playground.control
    let changedProps: DrawnProps = {}

    if (isControl) {
      changedProps = adjustControl(element)
    }

    if (isControl == false && playgroundParts.has(element.type)) {
      changedProps = readChangedProps(element, true)
    }

    if (element.key != null) {
      Object.assign(changedProps, { key: element.key })
    }

    // A control reads some settings only once, so it comes in again for them.
    if (isControl && startsOver) {
      Object.assign(changedProps, { key: `${ownKey} ${mountKey}` })
    }

    // Drawings also sit in other props than children, such as an icon.
    for (const [propName, propValue] of Object.entries(element.props)) {
      const isChanged = propName in changedProps

      if (isChanged == false && holdsDrawing(propValue)) {
        changedProps[propName] = adjustPiece(propValue)
      }
    }

    const props = { ...element.props, ...changedProps }
    const { children, ...otherProps } = props

    // One by one, as in the example itself, so React asks for no other keys.
    if (Array.isArray(children) && children.length > 1) {
      return createElement(element.type, otherProps, ...children)
    }

    return createElement(element.type, props)
  }

  function adjustPiece(piece: ReactNode, position = 0): ReactNode {
    if (Array.isArray(piece)) {
      return piece.map(adjustPiece).map(nameByPlace)
    }

    if (isElement(piece)) {
      return adjustElement(piece, position)
    }

    return piece
  }

  return { drawing: adjustPiece(drawing), controls }
}

// React takes the copies of an example for a list that was made on the spot, and
// asks for keys that the example itself doesn't need.
function nameByPlace(piece: ReactNode, place: number) {
  if (isElement(piece) && piece.key == null) {
    return cloneElement(piece, { key: `place ${place}` })
  }

  return piece
}

function holdsDrawing(propValue: unknown): propValue is ReactNode {
  if (Array.isArray(propValue)) {
    return propValue.some(holdsDrawing)
  }

  return isElement(propValue)
}
