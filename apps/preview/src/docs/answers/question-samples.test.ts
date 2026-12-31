import { describe, expect, test } from 'vitest'

import { appFolder, listTypeProblems } from '@/docs/checks/list-type-problems'
import { listAskedComponents } from './asked-components'

const TYPE_CHECK_MILLISECONDS = 60_000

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

  const createDesign: typeof import('touchmade/design').createDesign
  const createLanguage: typeof import('touchmade/language').createLanguage
  const DesignProvider: typeof import('touchmade/design-provider').DesignProvider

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

  // The reader's own values.
  const cards: import('react').ReactElement[]
  const cities: string[]
  const deleteFile: () => Promise<void>
  const design: ReturnType<typeof import('touchmade/design').createDesign>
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

// The website doesn't install expo-camera, so its camera is described here.
const EXPO_CAMERA = `
declare module 'expo-camera' {
  export function CameraView(props: { enableTorch: boolean; style: object }): null
}
`

const asked = listAskedComponents()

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
  // Not ".d.ts": TypeScript skips those, and a wrong path in the list would pass.
  const files = new Map([
    [`${folder}/what-an-app-has.ts`, WHAT_AN_APP_HAS],
    // ".d.ts", so that TypeScript takes it as the description of a package.
    [`${folder}/expo-camera.d.ts`, EXPO_CAMERA],
  ])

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

function describeSamples() {
  test(
    'every code sample uses only what the package has',
    everySampleCompiles,
    TYPE_CHECK_MILLISECONDS,
  )
}

describe('the code samples in the answers', describeSamples)
