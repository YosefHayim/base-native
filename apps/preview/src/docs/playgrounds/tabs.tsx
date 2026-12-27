import { Label } from 'base-native/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'base-native/tabs'

import copy from '@/copy/tabs.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const stageWidth = { width: 320 }

export const tabsPlayground = createPlayground({
  control: Tabs,
  apiRows: copy.api,
  importsByPath: {
    'base-native/label': { Label },
    'base-native/tabs': { Tabs, TabsContent, TabsList, TabsTrigger },
  },
  start: (
    <Tabs
      value="account"
      onValueChange={changesSetting('value')}
      style={stageWidth}
    >
      <TabsList>
        <TabsTrigger value="account">{copy.account}</TabsTrigger>
        <TabsTrigger value="password">{copy.password}</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <Label>{copy.accountPanel}</Label>
      </TabsContent>
      <TabsContent value="password">
        <Label>{copy.passwordPanel}</Label>
      </TabsContent>
    </Tabs>
  ),
  leavesOut: ['value', 'defaultValue'],
  alsoTries: ['TabsList variant', 'TabsTrigger count', 'TabsTrigger hasDot'],
})
