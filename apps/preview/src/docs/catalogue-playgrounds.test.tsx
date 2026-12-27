import * as React from 'react'
import * as reactJsx from 'react/jsx-runtime'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'
import { describe, expect, test } from 'vitest'

import { cataloguePlaygrounds } from './catalogue-playgrounds'
import { writeCodeSample } from './playground-section/code-sample'
import {
  drawWithSettings,
  listAllSettings,
  listElements,
  listPanelSettings,
  readStartValues,
} from './playground-section/drawing'
import {
  nameSample,
  type Playground,
  readControlName,
  readSettingChange,
} from './playground-section/playground'
import {
  createSettingId,
  type Setting,
  type SettingValues,
} from './playground-section/settings'

const TYPED_WORDS = 'Typed "words" &amp; {more}'
const TYPE_CHECK_MILLISECONDS = 60_000

const appFolder = ts.sys.getCurrentDirectory()
const playgrounds = listPlaygrounds()

function listPlaygrounds() {
  const found: [href: string, playground: Playground][] = []

  for (const [href, playground] of Object.entries(cataloguePlaygrounds)) {
    if (playground != null) {
      found.push([href, playground])
    }
  }

  return found
}

function listTriedValues({ kind }: Setting): unknown[] {
  switch (kind?.type) {
    case 'choice':
      return [...kind.choices]

    // Every control hands the name on to Entrance, so a few names are enough.
    case 'entrance':
      return ['none', 'fade', 'slide-start']

    case 'yes-no':
      return [true, false]

    case 'words':
      return [TYPED_WORDS]

    case 'number':
      return [kind.least, kind.most]

    case 'examples':
      return Object.values(kind.examples)

    case 'handler':
      return [kind.handler, undefined]

    default:
      return []
  }
}

// Round 1 gives every setting its first value, round 2 the second, and so on.
function listRounds(playground: Playground): SettingValues[] {
  const settings = listPanelSettings(playground)
  const triedValues = settings.map(listTriedValues)

  const roundCount = Math.max(
    ...triedValues.map(function countValues(values) {
      return values.length
    }),
  )

  const rounds: SettingValues[] = [{}]

  for (const round of Array(roundCount).keys()) {
    const chosenValues: Record<string, unknown> = {}

    for (const [place, setting] of settings.entries()) {
      const values = triedValues[place] ?? []

      chosenValues[setting.id] = values[round % values.length]
    }

    rounds.push(chosenValues)
  }

  return rounds
}

function listNamedSettings(playground: Playground): string[] {
  const controlName = readControlName(playground)

  const namesOfTheControl = [
    ...(playground.leavesOut ?? []),
    ...Object.keys(playground.kinds ?? {}),
    ...Object.keys(playground.dataTypes ?? {}),
  ]

  for (const element of listElements(playground.start)) {
    for (const propValue of Object.values(element.props)) {
      const change = readSettingChange(propValue)

      if (change != null) {
        namesOfTheControl.push(change.settingName)
      }
    }
  }

  const idsOfTheControl = namesOfTheControl.map(function addPart(name) {
    return createSettingId(controlName, name)
  })

  return [...idsOfTheControl, ...(playground.alsoTries ?? [])]
}

function runCodeSample(playground: Playground, codeSample: string) {
  const { outputText } = ts.transpileModule(codeSample, {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  })

  const modules: Record<string, unknown> = {
    ...playground.importsByPath,
    react: React,
    'react/jsx-runtime': reactJsx,
  }

  function requireModule(path: string) {
    return modules[path]
  }

  const exportedParts: Record<string, React.ComponentType> = {}
  const runSample = new Function('require', 'exports', outputText)

  runSample(requireModule, exportedParts)

  const Sample = exportedParts[nameSample(playground)]

  if (Sample == null) {
    throw new Error('The code sample exports no component.')
  }

  return <Sample />
}

function namesOnlyDocumentedSettings(_href: string, playground: Playground) {
  const documentedIds = listAllSettings(playground).map(function readId(row) {
    return row.id
  })

  for (const namedSetting of listNamedSettings(playground)) {
    expect(documentedIds).toContain(namedSetting)
  }
}

function hasSettingsToTry(_href: string, playground: Playground) {
  expect(listPanelSettings(playground).length).toBeGreaterThan(0)
}

function offersEveryEntrance(_href: string, playground: Playground) {
  const entranceSettings = listAllSettings(playground).filter(
    function isNamedEntrance(setting) {
      return setting.name == 'entrance'
    },
  )

  for (const setting of entranceSettings) {
    expect(setting.kind, setting.id).toEqual({ type: 'entrance' })
  }
}

function showsAnAmountForEveryNumber(_href: string, playground: Playground) {
  const startValues = readStartValues(playground)

  for (const setting of listPanelSettings(playground)) {
    if (setting.kind?.type == 'number') {
      expect(startValues[setting.id], setting.id).toBeTypeOf('number')
    }
  }
}

function everySettingReachesTheControl(_href: string, playground: Playground) {
  for (const setting of listPanelSettings(playground)) {
    for (const triedValue of listTriedValues(setting)) {
      const drawing = drawWithSettings(playground, { [setting.id]: triedValue })
      const drawnValues = readStartValues({ ...playground, start: drawing })

      expect(drawnValues[setting.id], setting.id).toBe(triedValue)
    }
  }
}

function codeDrawsWhatIsOnScreen(_href: string, playground: Playground) {
  for (const chosenValues of listRounds(playground)) {
    const drawing = drawWithSettings(playground, chosenValues)
    const codeSample = writeCodeSample(playground, drawing)
    const drawnByCode = runCodeSample(playground, codeSample)

    expect(renderToStaticMarkup(drawnByCode)).toBe(
      renderToStaticMarkup(drawing),
    )
  }
}

function everyCodeSampleCompiles() {
  const samples = new Map<string, string>()

  for (const [href, playground] of playgrounds) {
    for (const [round, chosenValues] of listRounds(playground).entries()) {
      const fileName = `${appFolder}/src${href}-${round}.tsx`
      const drawing = drawWithSettings(playground, chosenValues)

      samples.set(fileName, writeCodeSample(playground, drawing))
    }
  }

  expect(listTypeProblems(samples)).toEqual([])
}

function listTypeProblems(samples: ReadonlyMap<string, string>) {
  const configPath = `${appFolder}/tsconfig.json`
  const config = ts.getParsedCommandLineOfConfigFile(
    configPath,
    { noEmit: true },
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic() {} },
  )

  const options = config?.options ?? {}
  const host = ts.createCompilerHost(options)
  const readFromDisk = host.readFile
  const isOnDisk = host.fileExists
  const readSourceFromDisk = host.getSourceFile

  host.fileExists = function isKnownFile(fileName) {
    return samples.has(fileName) || isOnDisk(fileName)
  }

  host.readFile = function readKnownFile(fileName) {
    return samples.get(fileName) ?? readFromDisk(fileName)
  }

  host.getSourceFile = function readSource(fileName, languageVersion) {
    const sample = samples.get(fileName)

    if (sample == null) {
      return readSourceFromDisk(fileName, languageVersion)
    }

    return ts.createSourceFile(fileName, sample, languageVersion, true)
  }

  const program = ts.createProgram([...samples.keys()], options, host)
  const problems: string[] = []

  for (const fileName of samples.keys()) {
    const sourceFile = program.getSourceFile(fileName)

    for (const problem of program.getSemanticDiagnostics(sourceFile)) {
      const words = ts.flattenDiagnosticMessageText(problem.messageText, ' ')

      problems.push(`${fileName}: ${words}`)
    }
  }

  return problems
}

function describePlaygrounds() {
  test.each(playgrounds)(
    '%s names only settings from its docs table',
    namesOnlyDocumentedSettings,
  )
  test.each(playgrounds)('%s has settings to try', hasSettingsToTry)
  test.each(playgrounds)('%s offers every entrance', offersEveryEntrance)
  test.each(playgrounds)(
    '%s shows an amount for every number',
    showsAnAmountForEveryNumber,
  )
  test.each(playgrounds)(
    '%s changes when a setting changes',
    everySettingReachesTheControl,
  )
  test.each(playgrounds)(
    '%s shows code that draws what is on screen',
    codeDrawsWhatIsOnScreen,
  )
  test(
    'every code sample compiles in an app',
    everyCodeSampleCompiles,
    TYPE_CHECK_MILLISECONDS,
  )
}

describe('every playground', describePlaygrounds)
