import { HeaderNavigation } from 'base-native/header-navigation'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/header-navigation.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

interface HeaderTierSample {
  name: string
  api: string
  tier: 'simple' | 'dualTier'
}

const HEADER_TIER_SAMPLES: readonly HeaderTierSample[] = [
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

function showHeaderTier(sample: HeaderTierSample) {
  return (
    <SampleCase
      key={sample.tier}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <View style={looks.fill}>
        <HeaderNavigation
          closeMenuLabel={copy.closeMenu}
          currentCaption={copy.currentCaption}
          entrance="none"
          links={harborLinks}
          menuLabel={copy.menu}
          primaryAction={copy.newNote}
          productName={copy.productName}
          secondaryAction={copy.invite}
          layout={sample.tier}
        />
      </View>
    </SampleCase>
  )
}

export function HeaderNavigationPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.tiersNote} title={copy.tiersTitle}>
        {HEADER_TIER_SAMPLES.map(showHeaderTier)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
