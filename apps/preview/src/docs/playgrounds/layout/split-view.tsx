import { Button } from 'touchmade/button'
import { CardContent } from 'touchmade/card'
import { Label } from 'touchmade/label'
import { SplitView } from 'touchmade/split-view'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/split-view.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const looks = {
  view: { width: '100%' as const, height: 260, borderRadius: 16 },
  pane: { padding: 20 },
}

export const splitViewPlayground = createPlayground({
  control: SplitView,
  apiRows: copy.api,
  otherKitParts: [Tabs, TabsList, TabsTrigger],
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/card': { CardContent },
    'touchmade/label': { Label },
    'touchmade/split-view': { SplitView },
  },
  start: (
    <SplitView
      detail={
        <CardContent style={looks.pane}>
          <Label>{copy.plants[1]?.note}</Label>
        </CardContent>
      }
      leastDetailWidth={260}
      leastListWidth={160}
      list={
        <CardContent style={looks.pane}>
          <Button
            label={copy.plants[1]?.name ?? ''}
            variant="secondary"
            onPress={changesSettingTo('open', true, 'handleOpenPress')}
          />
        </CardContent>
      }
      listTitle={copy.listTitle}
      open={true}
      style={looks.view}
      onOpenChange={changesSetting('open')}
    />
  ),
  leavesOut: ['list', 'detail', 'empty', 'defaultOpen', 'listWidth'],
  kinds: {
    defaultListWidth: { type: 'number', least: 160, most: 480, step: 20 },
    leastListWidth: { type: 'number', least: 120, most: 320, step: 20 },
    leastDetailWidth: { type: 'number', least: 200, most: 480, step: 20 },
  },
  isWide: true,
})
