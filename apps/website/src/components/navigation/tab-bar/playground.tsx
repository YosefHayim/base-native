import { TabBar, type TabBarTab } from 'touchmade/tab-bar'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const tabs: readonly TabBarTab[] = [
  {
    name: 'home',
    label: copy.homeLabel,
    icon: 'menu',
  },
  {
    name: 'search',
    label: copy.searchLabel,
    icon: 'search',
  },
  {
    name: 'alerts',
    label: copy.alertsLabel,
    icon: 'warning',
    count: 3,
  },
]

const stageWidth = { width: 320 }

export const tabBarPlayground = createPlayground({
  control: TabBar,
  apiRows: copy.api,
  importsByPath: { 'touchmade/tab-bar': { TabBar } },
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
