import { design } from 'base-native/design'
import { TabBar, type TabBarTab } from 'base-native/tab-bar'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/tab-bar.json'

export function TabBarSample() {
  return (
    <View style={looks.plate}>
      <TabBar entrance="none" tabs={appTabs} />
    </View>
  )
}

const tabBarSampleWidth = 224

const looks = StyleSheet.create({
  plate: {
    width: tabBarSampleWidth,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
})

const appTabs: readonly TabBarTab[] = [
  {
    count: null,
    hasDot: false,
    icon: 'menu',
    label: copy.homeLabel,
    name: 'home',
  },
  {
    count: null,
    hasDot: false,
    icon: 'search',
    label: copy.searchLabel,
    name: 'search',
  },
  {
    count: 3,
    hasDot: false,
    icon: 'warning',
    label: copy.alertsLabel,
    name: 'alerts',
  },
  {
    count: null,
    hasDot: true,
    icon: 'ellipsis',
    label: copy.moreLabel,
    name: 'more',
  },
]
