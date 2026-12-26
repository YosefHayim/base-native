import {
  AppBar,
  type AppBarCommand,
  type AppBarSide,
} from 'base-native/app-bar'
import { useEffect } from 'react'
import copy from '@/copy/app-bar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const TOP_PLACE = 'top' as const
const BOTTOM_PLACE = 'bottom' as const

interface AppBarSample {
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

const APP_BAR_SAMPLES: readonly AppBarSample[] = [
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

function showAppBarSample(sample: AppBarSample) {
  return (
    <SampleCase
      key={sample.place}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <AppBar
        commands={sample.commands}
        entrance="none"
        side={sample.place}
        title={sample.title}
      />
    </SampleCase>
  )
}

export function AppBarPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {APP_BAR_SAMPLES.map(showAppBarSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
