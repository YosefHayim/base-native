import { StyleSheet, View } from 'react-native'
import { HeaderNavigation } from 'touchmade/header-navigation'
import copy from '@/copy/header-navigation.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const harborLinks = [
  {
    name: copy.desk,
    sublinks: [copy.inbox, copy.drafts, copy.sent],
  },
  {
    name: copy.calendar,
    sublinks: [copy.today, copy.week, copy.month],
  },
  {
    name: copy.tasks,
    sublinks: [copy.openTasks, copy.doneTasks, copy.laterTasks],
  },
  {
    name: copy.notes,
    sublinks: [copy.allNotes, copy.pinnedNotes, copy.archivedNotes],
  },
]

interface HeaderTierExample {
  name: string
  api: string
  tier: 'simple' | 'dualTier'
}

const HEADER_TIER_EXAMPLES: readonly HeaderTierExample[] = [
  {
    name: copy.simpleName,
    api: copy.simpleApi,
    tier: 'simple',
  },
  {
    name: copy.dualName,
    api: copy.dualApi,
    tier: 'dualTier',
  },
]

function showHeaderTier(example: HeaderTierExample) {
  return (
    <ExampleCase
      key={example.tier}
      api={example.api}
      name={example.name}
      span="full"
    >
      <View style={styles.fill}>
        <HeaderNavigation
          closeMenuLabel={copy.closeMenu}
          currentCaption={copy.currentCaption}
          entrance="none"
          links={harborLinks}
          menuLabel={copy.menu}
          primaryAction={copy.newNote}
          productName={copy.productName}
          secondaryAction={copy.invite}
          layout={example.tier}
        />
      </View>
    </ExampleCase>
  )
}

export function HeaderNavigationExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.tiersNote} title={copy.tiersTitle}>
        {HEADER_TIER_EXAMPLES.map(showHeaderTier)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
