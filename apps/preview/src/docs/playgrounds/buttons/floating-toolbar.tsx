import { View } from 'react-native'
import { FloatingToolbar } from 'touchmade/floating-toolbar'

import copy from '@/copy/floating-toolbar.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const screenSize = { width: 340, maxWidth: '100%', height: 260 } as const

export const floatingToolbarPlayground = createPlayground({
  control: FloatingToolbar,
  apiRows: copy.api,
  importsByPath: {
    'react-native': { View },
    'touchmade/floating-toolbar': { FloatingToolbar },
  },
  start: (
    <View style={screenSize}>
      <FloatingToolbar
        folded={false}
        groups={[
          {
            id: 'draw',
            tools: [
              { id: 'select', label: copy.select, icon: 'scan' },
              { id: 'pencil', label: copy.pencil, icon: 'edit' },
              { id: 'color', label: copy.color, icon: 'palette' },
            ],
          },
          {
            id: 'add',
            tools: [
              { id: 'comment', label: copy.comment, icon: 'comment' },
              { id: 'picture', label: copy.picture, icon: 'picture' },
            ],
          },
        ]}
        moreTools={[
          { id: 'link', label: copy.link, icon: 'link' },
          { id: 'place', label: copy.place, icon: 'pin' },
          { id: 'attach', label: copy.attach, icon: 'attach' },
        ]}
        open={false}
        side="bottom"
        value="pencil"
        onFoldedChange={changesSetting('folded')}
        onOpenChange={changesSetting('open')}
        onValueChange={changesSetting('value')}
      />
    </View>
  ),
  dataTypes: { groups: 'FloatingToolGroup[]', moreTools: 'FloatingTool[]' },
  leavesOut: ['defaultValue', 'defaultFolded', 'defaultOpen'],
})
