import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { TabBar, type TabBarTab } from 'touchmade/tab-bar'

import copy from '@/copy/tab-bar.json'

export function TabBarCardPicture() {
  return (
    <View style={styles.plate}>
      <TabBar entrance="none" tabs={appTabs} />
    </View>
  )
}

const tabBarCardPictureWidth = 224

const styles = StyleSheet.create({
  plate: {
    width: tabBarCardPictureWidth,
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
