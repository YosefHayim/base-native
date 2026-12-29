import type { ComponentType, ReactNode } from 'react'

import type { ApiRow } from '@/docs/component-page/api-parts'
import type { SettingKind } from './settings'

type NameOf<Props> = Extract<keyof Props, string>

export interface Playground {
  control: unknown
  apiRows: readonly ApiRow[]
  importsByPath: Readonly<Record<string, Readonly<object>>>
  start: ReactNode
  // The rest of the kit that the example of the page is made of.
  otherKitParts?: readonly unknown[]
  leavesOut?: readonly string[]
  alsoTries?: readonly string[]
  kinds?: Readonly<Partial<Record<string, SettingKind>>>
  dataTypes?: Readonly<Partial<Record<string, string>>>
  // Choices that an app imports instead of writing them as a word.
  importedChoices?: Readonly<Record<string, Readonly<Record<string, unknown>>>>
  isWide?: boolean
  // For dates that are one moment all over the world, such as a booked time.
  // The code then writes them in UTC, so it reads the same in every time zone.
  writesDatesInUtc?: boolean
  // A whole app screen, shown on a phone.
  isScreen?: boolean
}

interface PlaygroundOf<Props> extends Playground {
  control: ComponentType<Props>
  leavesOut?: readonly NameOf<Props>[]
  kinds?: Readonly<Partial<Record<NameOf<Props>, SettingKind>>>
  dataTypes?: Readonly<Partial<Record<NameOf<Props>, string>>>
}

export interface ImportedName {
  name: string
  tag: string
  importedAs: string
  path: string
}

interface SettingChange {
  settingName: string
  fixedValue?: { value: unknown; handlerName: string }
}

// The control's own props decide which setting names compile.
export function createPlayground<Props>(
  playground: PlaygroundOf<Props>,
): Playground {
  return playground
}

const settingChanges = new WeakMap<object, SettingChange>()

// "cart" in the panel is cartScene in the app.
export function readChosenValue(
  playground: Playground,
  settingName: string,
  shownValue: unknown,
) {
  const importedChoices = playground.importedChoices?.[settingName] ?? {}

  if (typeof shownValue == 'string' && shownValue in importedChoices) {
    return importedChoices[shownValue]
  }

  return shownValue
}

export function nameChosenValue(
  playground: Playground,
  settingName: string,
  chosenValue: unknown,
) {
  const importedChoices = playground.importedChoices?.[settingName] ?? {}

  for (const [choice, importedValue] of Object.entries(importedChoices)) {
    if (importedValue == chosenValue) {
      return choice
    }
  }

  return chosenValue
}

export function changesSetting(settingName: string) {
  return markChange({ settingName })
}

export function changesSettingTo(
  settingName: string,
  value: unknown,
  handlerName: string,
) {
  return markChange({ settingName, fixedValue: { value, handlerName } })
}

function markChange(change: SettingChange) {
  // Does nothing by itself: the section on the page swaps it for a real handler.
  function changeMark(_nextValue?: unknown) {}

  settingChanges.set(changeMark, change)

  return changeMark
}

interface WrittenHandler {
  handlerName: string
  line: string
  uses: unknown
}

const writtenHandlers = new WeakMap<object, WrittenHandler>()

// The code under the playground shows this line instead of an empty function.
export function runsLine(run: () => void, handler: WrittenHandler) {
  writtenHandlers.set(run, handler)

  return run
}

export function readWrittenHandler(handler: unknown) {
  if (typeof handler == 'function') {
    return writtenHandlers.get(handler)
  }

  return undefined
}

export function readSettingChange(handler: unknown) {
  if (typeof handler == 'function') {
    return settingChanges.get(handler)
  }

  return undefined
}

export function listImportedNames(playground: Playground) {
  const importedNames = new Map<unknown, ImportedName>()

  for (const [path, parts] of Object.entries(playground.importsByPath)) {
    for (const [name, part] of Object.entries(parts)) {
      importedNames.set(part, { name, tag: name, importedAs: name, path })

      // Card.Title would be called Title in the docs table.
      if (isGroupOfParts(part)) {
        for (const [innerName, innerPart] of Object.entries(part)) {
          const tag = `${name}.${innerName}`

          importedNames.set(innerPart, {
            name: innerName,
            tag,
            importedAs: name,
            path,
          })
        }
      }
    }
  }

  return importedNames
}

function isGroupOfParts(part: unknown): part is object {
  return typeof part == 'object' && part != null && '$$typeof' in part == false
}

export function readControl(playground: Playground): ImportedName {
  const control = listImportedNames(playground).get(playground.control)

  if (control == null) {
    throw new Error('Add the control to the imports of its playground.')
  }

  return control
}

export function readControlName(playground: Playground) {
  return readControl(playground).name
}

export function nameSample(playground: Playground) {
  return `${readControl(playground).importedAs}Sample`
}
