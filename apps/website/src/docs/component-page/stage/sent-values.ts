import { listPanelSettings } from '@/docs/playground-section/drawing'
import type { Playground } from '@/docs/playground-section/playground'
import type { Setting, SettingValues } from '@/docs/playground-section/settings'

type SentValue =
  | { settingId: string; exampleName: string }
  | { settingId: string; plainValue: unknown }

const HANDLER_NAME = 'handler'

// The phone on the stage is a window of its own. Drawings and functions of this
// window don't work in another one, so they travel by their names.
export function packValues(
  playground: Playground | null,
  changedValues: SettingValues,
): SentValue[] {
  return Object.entries(changedValues).map(function pack([settingId, value]) {
    const examples = listExamples(findSetting(playground, settingId))
    const example = Object.entries(examples).find(function isChosen([, known]) {
      return known == value
    })

    if (example != null) {
      return { settingId, exampleName: example[0] }
    }

    return { settingId, plainValue: value }
  })
}

export function unpackValues(
  playground: Playground | null,
  sentValues: readonly SentValue[],
): SettingValues {
  const values = sentValues.map(function unpack(sent) {
    if ('exampleName' in sent) {
      const examples = listExamples(findSetting(playground, sent.settingId))

      return [sent.settingId, examples[sent.exampleName]]
    }

    return [sent.settingId, adoptValue(sent.plainValue)]
  })

  return Object.fromEntries(values)
}

// A date from another window isn't a Date here. A copy is.
export function adoptValue(value: unknown): unknown {
  if (typeof value != 'object') {
    return value
  }

  return structuredClone(value)
}

function findSetting(playground: Playground | null, settingId: string) {
  if (playground == null) {
    return undefined
  }

  return listPanelSettings(playground).find(function hasId(setting) {
    return setting.id == settingId
  })
}

function listExamples(
  setting: Setting | undefined,
): Readonly<Record<string, unknown>> {
  switch (setting?.kind?.type) {
    case 'examples':
      return setting.kind.examples

    case 'handler':
      return { [HANDLER_NAME]: setting.kind.handler }

    default:
      return {}
  }
}
