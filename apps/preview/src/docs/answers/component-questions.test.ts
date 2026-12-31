import ts from 'typescript'
import { describe, expect, test } from 'vitest'

import { catalogueEntries } from '@/docs/catalogue/catalogue'
import { appFolder, listTypeProblems } from '@/docs/checks/list-type-problems'
import { readAnswerPieces } from './answer-pieces'
import type { Answers, Question } from './component-answers'

const TYPE_CHECK_MILLISECONDS = 60_000
const ADD_COMMAND = 'npx touchmade add '

// A sample is short: it leaves out what the reader's app has already. The samples
// are compiled together with this list, so a part, a prop or an import that
// doesn't exist fails the test.
const WHAT_AN_APP_HAS = `
declare global {
  const useRef: typeof import('react').useRef
  const useState: typeof import('react').useState

  const FlatList: typeof import('react-native').FlatList
  const Modal: typeof import('react-native').Modal
  const Pressable: typeof import('react-native').Pressable
  const ScrollView: typeof import('react-native').ScrollView
  const View: typeof import('react-native').View

  const createDesign: typeof import('touchmade').createDesign
  const createLanguage: typeof import('touchmade').createLanguage
  const DesignProvider: typeof import('touchmade').DesignProvider

  const AlertDialog: typeof import('touchmade/alert-dialog').AlertDialog
  const AlertDialogAction: typeof import('touchmade/alert-dialog').AlertDialogAction
  const AlertDialogCancel: typeof import('touchmade/alert-dialog').AlertDialogCancel
  const AlertDialogContent: typeof import('touchmade/alert-dialog').AlertDialogContent
  const AlertDialogFooter: typeof import('touchmade/alert-dialog').AlertDialogFooter
  const AlertDialogTitle: typeof import('touchmade/alert-dialog').AlertDialogTitle
  const Button: typeof import('touchmade/button').Button
  const Calendar: typeof import('touchmade/calendar').Calendar
  const CameraCapture: typeof import('touchmade/camera-capture').CameraCapture
  const Carousel: typeof import('touchmade/carousel').Carousel
  const CarouselContent: typeof import('touchmade/carousel').CarouselContent
  const Chart: typeof import('touchmade/chart').Chart
  const Checkbox: typeof import('touchmade/checkbox').Checkbox
  const DatePicker: typeof import('touchmade/date-picker').DatePicker
  const DeepCarousel: typeof import('touchmade/deep-carousel').DeepCarousel
  const Dialog: typeof import('touchmade/dialog').Dialog
  const DropdownMenu: typeof import('touchmade/dropdown-menu').DropdownMenu
  const DropdownMenuContent: typeof import('touchmade/dropdown-menu').DropdownMenuContent
  const DropdownMenuItem: typeof import('touchmade/dropdown-menu').DropdownMenuItem
  const Select: typeof import('touchmade/select').Select
  const SheetBody: typeof import('touchmade/sheet').SheetBody
  const SheetContent: typeof import('touchmade/sheet').SheetContent
  const SheetHeader: typeof import('touchmade/sheet').SheetHeader
  const SheetTitle: typeof import('touchmade/sheet').SheetTitle
  const Slider: typeof import('touchmade/slider').Slider
  const Skeleton: typeof import('touchmade/skeleton').Skeleton
  const Tabs: typeof import('touchmade/tabs').Tabs
  const TabsContent: typeof import('touchmade/tabs').TabsContent
  const TabsList: typeof import('touchmade/tabs').TabsList
  const TabsTrigger: typeof import('touchmade/tabs').TabsTrigger
  const toast: typeof import('touchmade/toast').toast
  const Toaster: typeof import('touchmade/toast').Toaster

  // From expo-camera, which the website doesn't install.
  const CameraView: (props: { enableTorch: boolean; style: object }) => null

  // The reader's own values.
  const cards: import('react').ReactElement[]
  const cities: string[]
  const deleteFile: () => Promise<void>
  const design: ReturnType<typeof import('touchmade').createDesign>
  const guests: number
  const isOpen: boolean
  const renderVisit: () => import('react').ReactElement
  const rows: import('react').ReactNode
  const save: () => void
  const series: import('react').ComponentProps<typeof Chart>['series']
  const setGuests: (guests: number) => void
  const setIsOpen: (isOpen: boolean) => void
  const slides: import('react').ReactNode
  const slidesAndButtons: import('react').ReactNode
  const triggerAndItems: import('react').ReactNode
  const triggerAndRows: import('react').ReactNode
  const uploadPhotos: () => Promise<void>
  const visits: string[] | null
}

export {}
`

// Names in an answer that come from React Native or Expo.
const NAMES_FROM_OUTSIDE: readonly string[] = [
  'enableTorch',
  'expo-camera',
  'expo-haptics',
  'react-native-svg',
]

const copyFolder = `${appFolder}/src/copy`
const kitFolder = `${appFolder}/../../packages/ui/src`
const asked = listAskedComponents()
const kitNames = listKitNames()

interface AskedComponent {
  name: string
  questions: Question[]
}

interface Copy {
  answers?: Partial<Answers>
  askedQuestions?: Question[]
}

function readCopies() {
  return ts.sys
    .readDirectory(copyFolder, ['.json'])
    .map(function readOne(filePath) {
      const written = ts.sys.readFile(filePath) ?? '{}'
      const copy: Copy = JSON.parse(written)
      const name = filePath.replace(`${copyFolder}/`, '').replace('.json', '')

      return { name, copy }
    })
}

function listAskedComponents() {
  const found: AskedComponent[] = []

  for (const { name, copy } of readCopies()) {
    if (copy.askedQuestions != null) {
      found.push({ name, questions: copy.askedQuestions })
    }
  }

  return found
}

// Every name that is written somewhere in the code of the package.
function listNames(code: string) {
  const names: string[] = []
  const sourceFile = ts.createSourceFile(
    'names.tsx',
    code,
    ts.ScriptTarget.Latest,
  )

  function collect(node: ts.Node) {
    if (ts.isIdentifier(node)) {
      names.push(node.text)
    }

    ts.forEachChild(node, collect)
  }

  collect(sourceFile)

  return names
}

function listKitNames() {
  const filePaths = ts.sys.readDirectory(kitFolder, ['.ts', '.tsx'])
  const names = filePaths.flatMap(function listNamesOfFile(filePath) {
    return listNames(ts.sys.readFile(filePath) ?? '')
  })

  return new Set(names)
}

// The names between two ` in an answer that are not links to another page.
function listCodeNames({ answer, links }: Question) {
  return readAnswerPieces(answer, links ?? {})
    .filter(function isCode(piece) {
      return piece.kind == 'code'
    })
    .map(function readWords(piece) {
      return piece.words
    })
}

function isKnownName(written: string) {
  // Of a prop written with its value, such as clock={24}, the prop has to exist.
  const [namedPart = ''] = written.split('=')

  if (NAMES_FROM_OUTSIDE.includes(namedPart)) {
    return true
  }

  const names = listNames(namedPart)

  return (
    names.length > 0 &&
    names.every(function isInKit(name) {
      return kitNames.has(name)
    })
  )
}

function namesOnlyWhatExists() {
  const unknownNames: string[] = []

  for (const { name, questions } of asked) {
    const codeNames = questions.flatMap(listCodeNames)
    const otherNames = codeNames.filter(function isNotCommand(codeName) {
      return codeName.startsWith(ADD_COMMAND) == false
    })

    for (const codeName of otherNames) {
      if (isKnownName(codeName) == false) {
        unknownNames.push(`${name}: ${codeName}`)
      }
    }
  }

  expect(unknownNames).toEqual([])
}

function addsOnlyRealComponents() {
  const written = ts.sys.readFile(`${kitFolder}/../package.json`) ?? '{}'
  const kitPackage: { exports: Record<string, unknown> } = JSON.parse(written)
  const importableNames = Object.keys(kitPackage.exports)

  for (const { questions } of asked) {
    for (const { answer } of questions) {
      const [, ...textsAfterCommand] = answer.split(ADD_COMMAND)

      for (const textAfterCommand of textsAfterCommand) {
        const [componentName] = textAfterCommand.split('`')

        expect(importableNames).toContain(`./${componentName}`)
      }
    }
  }
}

function linksToRealPages() {
  const componentPaths = catalogueEntries.map(function readPath(entry): string {
    return entry.href
  })

  for (const { name, questions } of asked) {
    for (const { answer, links = {} } of questions) {
      const pieces = readAnswerPieces(answer, links)
      const linkedNames = pieces
        .filter(function isLink(piece) {
          return piece.kind == 'link'
        })
        .map(function readWords(piece) {
          return piece.words
        })

      expect(linkedNames, name).toEqual(Object.keys(links))

      for (const address of Object.values(links)) {
        expect(componentPaths, name).toContain(address)
      }
    }
  }
}

// A sample as a file of an app: its imports first, the rest inside a function.
function writeSampleFile(code: string) {
  const lines = code.split('\n')
  const importLines = lines.filter(function isImport(line) {
    return line.startsWith('import ')
  })
  const otherLines = lines.filter(function isNotImport(line) {
    return line.startsWith('import ') == false
  })
  const body = otherLines.join('\n').replaceAll('export function', 'function')

  // The browser has a Text and a StyleSheet of its own, so these two are
  // imported and not listed with the rest.
  if (code.includes("from 'react-native'") == false) {
    importLines.push("import { StyleSheet, Text } from 'react-native'")
  }

  return `${importLines.join('\n')}\n\nexport async function Sample() {\n${body}\n}\n`
}

function everySampleCompiles() {
  const folder = `${appFolder}/src/docs/answers`
  const files = new Map([[`${folder}/what-an-app-has.d.ts`, WHAT_AN_APP_HAS]])

  for (const { name, questions } of asked) {
    for (const [position, { code }] of questions.entries()) {
      if (code != null) {
        files.set(`${folder}/${name}-${position}.tsx`, writeSampleFile(code))
      }
    }
  }

  // A sample may make something and leave its use to the reader.
  const problems = listTypeProblems(files).filter(
    function isMoreThanUnused(problem) {
      const isUnused =
        problem.endsWith('is never read.') || problem.endsWith('are unused.')

      return isUnused == false
    },
  )

  expect(files.size).toBeGreaterThan(1)
  expect(problems).toEqual([])
}

function writesDownWhereItWasAsked() {
  for (const { name, questions } of asked) {
    for (const { source } of questions) {
      expect(source.startsWith('https://'), name).toBe(true)
    }
  }
}

function neverRepeats() {
  const questions = asked.flatMap(function listQuestions(component) {
    return component.questions
  })
  const usualAnswers = readCopies().flatMap(function listUsualAnswers({
    copy,
  }) {
    const { goodFor, betterElsewhere, realData } = copy.answers ?? {}

    return [goodFor, betterElsewhere, realData].filter(
      function isWritten(answer) {
        return answer != null
      },
    )
  })
  const answers = questions.map(function readAnswer(question) {
    return question.answer
  })
  const titles = questions.map(function readTitle(question) {
    return question.question
  })
  const allAnswers = [...usualAnswers, ...answers]

  expect(answers.length).toBeGreaterThan(0)
  expect(new Set(allAnswers).size).toBe(allAnswers.length)
  expect(new Set(titles).size).toBe(titles.length)
}

function describeQuestions() {
  test(
    'every question has the address where somebody asked it',
    writesDownWhereItWasAsked,
  )
  test('no question and no answer stands on two pages', neverRepeats)
  test('every prop and part that an answer names exists', namesOnlyWhatExists)
  test(
    'every command in an answer adds a component we have',
    addsOnlyRealComponents,
  )
  test('every link in an answer leads to a component we have', linksToRealPages)
  test(
    'every code sample uses only what the package has',
    everySampleCompiles,
    TYPE_CHECK_MILLISECONDS,
  )
}

describe('the questions about a component', describeQuestions)
