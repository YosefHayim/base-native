import { HeaderNavigation } from 'base-native/header-navigation'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/header-navigation.json'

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

const headerTiers = ['simple', 'dualTier'] as const

function showHeader(tier: 'simple' | 'dualTier') {
  return (
    <HeaderNavigation
      key={tier}
      closeMenuLabel={copy.closeMenu}
      currentCaption={copy.currentCaption}
      links={harborLinks}
      menuLabel={copy.menu}
      primaryAction={copy.newNote}
      productName={copy.productName}
      secondaryAction={copy.invite}
      tier={tier}
    />
  )
}

export function HeaderNavigationPreview() {
  return <View style={looks.stack}>{headerTiers.map(showHeader)}</View>
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
    width: '100%',
  },
})
