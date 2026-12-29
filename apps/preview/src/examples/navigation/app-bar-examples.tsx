import { useEffect } from 'react'
import { AppBar, type AppBarCommand, type AppBarSide } from 'touchmade/app-bar'
import copy from '@/copy/app-bar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

const TOP_PLACE = 'top' as const
const BOTTOM_PLACE = 'bottom' as const

interface AppBarExample {
  api: string
  commands: readonly AppBarCommand[]
  name: string
  place: AppBarSide
  title: string
}

function ignorePress() {}

const TOP_COMMANDS: readonly AppBarCommand[] = [
  {
    icon: 'search',
    disabled: false,
    label: copy.search,
    name: 'search',
    onPress: ignorePress,
  },
  {
    icon: 'plus',
    disabled: false,
    label: copy.add,
    name: 'add',
    onPress: ignorePress,
  },
  {
    icon: 'menu',
    disabled: false,
    label: copy.menu,
    name: 'menu',
    onPress: ignorePress,
  },
  {
    icon: 'ellipsis',
    disabled: false,
    label: copy.more,
    name: 'more',
    onPress: ignorePress,
  },
  {
    icon: 'info',
    disabled: false,
    label: copy.about,
    name: 'about',
    onPress: ignorePress,
  },
]

const BOTTOM_COMMANDS: readonly AppBarCommand[] = [
  {
    icon: 'search',
    disabled: false,
    label: copy.search,
    name: 'search',
    onPress: ignorePress,
  },
  {
    icon: 'plus',
    disabled: true,
    label: copy.add,
    name: 'add',
    onPress: ignorePress,
  },
  {
    icon: 'menu',
    disabled: false,
    label: copy.menu,
    name: 'menu',
    onPress: ignorePress,
  },
]

const APP_BAR_EXAMPLES: readonly AppBarExample[] = [
  {
    api: copy.topApi,
    commands: TOP_COMMANDS,
    name: copy.topName,
    place: TOP_PLACE,
    title: copy.inboxTitle,
  },
  {
    api: copy.bottomApi,
    commands: BOTTOM_COMMANDS,
    name: copy.bottomName,
    place: BOTTOM_PLACE,
    title: copy.libraryTitle,
  },
]

function showAppBarExample(example: AppBarExample) {
  return (
    <ExampleCase
      key={example.place}
      api={example.api}
      name={example.name}
      span="full"
    >
      <AppBar
        commands={example.commands}
        entrance="none"
        side={example.place}
        title={example.title}
      />
    </ExampleCase>
  )
}

export function AppBarExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {APP_BAR_EXAMPLES.map(showAppBarExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
