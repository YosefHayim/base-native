import { useEffect } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { NavBar, NavBarLargeTitle, useLargeTitle } from 'touchmade/nav-bar'
import { SectionList } from 'touchmade/section-list'
import copy from '@/copy/nav-bar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

interface NavBarExample {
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

const NAV_BAR_EXAMPLES: readonly NavBarExample[] = [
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

function showNavBarExample(example: NavBarExample) {
  return (
    <ExampleCase
      key={example.name}
      api={example.api}
      name={example.name}
      span="full"
    >
      <NavBar
        backLabel={example.backLabel}
        entrance="none"
        title={example.title}
        trailingLabel={example.trailingLabel}
      />
    </ExampleCase>
  )
}

export function NavBarExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {NAV_BAR_EXAMPLES.map(showNavBarExample)}
      </ExampleGroup>

      <ExampleGroup note={copy.largeNote} title={copy.largeTitle}>
        <ExampleCase api={copy.pageApi} name={copy.pageName} span="half">
          <LargeTitlePage />
        </ExampleCase>

        <ExampleCase api={copy.listApi} name={copy.listName} span="half">
          <LargeTitleList />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

export function LargeTitlePage() {
  const largeTitle = useLargeTitle()

  return (
    <View style={styles.screen}>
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
    <View style={styles.screen}>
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
    <View key={walk.name} style={styles.walk}>
      <Text style={styles.walkName}>{walk.name}</Text>
      <Text style={styles.walkLength}>{walk.length}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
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
