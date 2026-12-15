import {
  AppBar,
  type AppBarCommand,
  type AppBarPlace,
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
  place: AppBarPlace
  title: string
}

function ignorePress() {}

const TOP_COMMANDS: readonly AppBarCommand[] = [
  {
    icon: 'search',
    isDisabled: false,
    label: copy.search,
    name: 'search',
    onPress: ignorePress,
  },
  {
    icon: 'plus',
    isDisabled: false,
    label: copy.add,
    name: 'add',
    onPress: ignorePress,
  },
  {
    icon: 'menu',
    isDisabled: false,
    label: copy.menu,
    name: 'menu',
    onPress: ignorePress,
  },
  {
    icon: 'ellipsis',
    isDisabled: false,
    label: copy.more,
    name: 'more',
    onPress: ignorePress,
  },
  {
    icon: 'info',
    isDisabled: false,
    label: copy.about,
    name: 'about',
    onPress: ignorePress,
  },
]

const BOTTOM_COMMANDS: readonly AppBarCommand[] = [
  {
    icon: 'search',
    isDisabled: false,
    label: copy.search,
    name: 'search',
    onPress: ignorePress,
  },
  {
    icon: 'plus',
    isDisabled: true,
    label: copy.add,
    name: 'add',
    onPress: ignorePress,
  },
  {
    icon: 'menu',
    isDisabled: false,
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
        place={sample.place}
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
