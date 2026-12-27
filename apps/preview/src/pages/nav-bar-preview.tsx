import { design } from 'base-native/design'
import { NavBar, NavBarLargeTitle, useLargeTitle } from 'base-native/nav-bar'
import { SectionList } from 'base-native/section-list'
import { useEffect } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/nav-bar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

interface NavBarSample {
  api: string
  backLabel: string | null
  name: string
  title: string
  trailingLabel: string | null
}

interface Walk {
  name: string
  length: string
}

const NAV_BAR_SAMPLES: readonly NavBarSample[] = [
  {
    api: copy.titleOnlyApi,
    backLabel: null,
    name: copy.titleOnlyName,
    title: copy.inboxTitle,
    trailingLabel: null,
  },
  {
    api: copy.backTitleApi,
    backLabel: copy.back,
    name: copy.backTitleName,
    title: copy.messageTitle,
    trailingLabel: null,
  },
  {
    api: copy.bothEndsApi,
    backLabel: copy.back,
    name: copy.bothEndsName,
    title: copy.threadTitle,
    trailingLabel: copy.edit,
  },
]

function showNavBarSample(sample: NavBarSample) {
  return (
    <SampleCase
      key={sample.name}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <NavBar
        backLabel={sample.backLabel}
        entrance="none"
        title={sample.title}
        trailingLabel={sample.trailingLabel}
      />
    </SampleCase>
  )
}

export function NavBarPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {NAV_BAR_SAMPLES.map(showNavBarSample)}
      </SampleGroup>

      <SampleGroup note={copy.largeNote} title={copy.largeTitle}>
        <SampleCase api={copy.pageApi} name={copy.pageName} span="half">
          <LargeTitlePage />
        </SampleCase>

        <SampleCase api={copy.listApi} name={copy.listName} span="half">
          <LargeTitleList />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

export function LargeTitlePage() {
  const largeTitle = useLargeTitle()

  return (
    <View style={looks.screen}>
      <NavBar
        entrance="none"
        largeTitle={largeTitle}
        title={copy.walksTitle}
        trailingLabel={copy.edit}
      />

      <ScrollView scrollEventThrottle={16} onScroll={largeTitle.onScroll}>
        <NavBarLargeTitle largeTitle={largeTitle} title={copy.walksTitle} />
        {copy.walks.map(showWalk)}
      </ScrollView>
    </View>
  )
}

function LargeTitleList() {
  const largeTitle = useLargeTitle()

  return (
    <View style={looks.screen}>
      <NavBar
        backLabel={copy.back}
        entrance="none"
        largeTitle={largeTitle}
        title={copy.notesTitle}
      />

      <SectionList
        entrance="none"
        header={
          <NavBarLargeTitle largeTitle={largeTitle} title={copy.notesTitle} />
        }
        sections={copy.noteSections}
        onScroll={largeTitle.onScroll}
      />
    </View>
  )
}

function showWalk(walk: Walk) {
  return (
    <View key={walk.name} style={looks.walk}>
      <Text style={looks.walkName}>{walk.name}</Text>
      <Text style={looks.walkLength}>{walk.length}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  screen: {
    width: '100%',
    height: 320,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
    backgroundColor: design.background,
  },
  walk: {
    marginHorizontal: 16,
    paddingVertical: 12,
    gap: 2,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  walkName: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  walkLength: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
