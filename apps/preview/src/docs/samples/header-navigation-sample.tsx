import { HeaderNavigation } from 'base-native/header-navigation'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/header-navigation.json'

import { FittedSample } from './sample-frame'

interface HeaderLink {
  name: string
  sublinks: readonly string[]
}

export function HeaderNavigationSample() {
  return (
    <FittedSample
      sampleHeight={headerSampleHeight}
      sampleWidth={headerSampleWidth}
    >
      <View style={looks.page}>
        <HeaderNavigation
          closeMenuLabel={copy.closeMenu}
          currentCaption={copy.currentCaption}
          entrance="none"
          links={harborLinks}
          menuLabel={copy.menu}
          primaryAction="New"
          productName={copy.productName}
          secondaryAction={copy.invite}
          layout="simple"
        />
      </View>
    </FittedSample>
  )
}

const headerSampleWidth = 340
const headerSampleHeight = 168

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})

const harborLinks: readonly HeaderLink[] = [
  {
    name: copy.desk,
    sublinks: [copy.inbox, copy.drafts, copy.sent],
  },
  {
    name: copy.tasks,
    sublinks: [copy.openTasks, copy.doneTasks, copy.laterTasks],
  },
]
