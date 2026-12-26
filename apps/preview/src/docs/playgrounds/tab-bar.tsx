import { TabBar, type TabBarTab } from 'base-native/tab-bar'

import copy from '@/copy/tab-bar.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const tabs: readonly TabBarTab[] = [
  {
    name: 'home',
    label: copy.homeLabel,
    icon: 'menu',
    count: null,
    hasDot: false,
  },
  {
    name: 'search',
    label: copy.searchLabel,
    icon: 'search',
    count: null,
    hasDot: false,
  },
  {
    name: 'alerts',
    label: copy.alertsLabel,
    icon: 'warning',
    count: 3,
    hasDot: false,
  },
]

const stageWidth = { width: 320 }

export const tabBarPlayground = createPlayground({
  control: TabBar,
  apiRows: copy.api,
  importsByPath: { 'base-native/tab-bar': { TabBar } },
  start: (
    <TabBar
      tabs={tabs}
      value="home"
      onValueChange={changesSetting('value')}
      style={stageWidth}
    />
  ),
  leavesOut: ['value', 'defaultValue'],
  dataTypes: { tabs: 'TabBarTab[]' },
})
