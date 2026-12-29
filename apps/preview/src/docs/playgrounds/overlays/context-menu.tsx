import { View } from 'react-native'
import { Card, CardDescription, CardHeader, CardTitle } from 'touchmade/card'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from 'touchmade/context-menu'

import copy from '@/copy/context-menu.json'

import { createPlayground } from '@/docs/playground-section/playground'

const rowWidth = { width: 280 }

export const contextMenuPlayground = createPlayground({
  control: ContextMenu,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/card': { Card, CardDescription, CardHeader, CardTitle },
    'touchmade/context-menu': {
      ContextMenu,
      ContextMenuContent,
      ContextMenuItem,
      ContextMenuSeparator,
      ContextMenuTrigger,
    },
    'react-native': { View },
  },
  start: (
    <ContextMenu>
      <ContextMenuTrigger>
        <View style={rowWidth}>
          <Card entrance="none">
            <CardHeader>
              <CardTitle>{copy.showcase.file}</CardTitle>
              <CardDescription>{copy.showcase.hint}</CardDescription>
            </CardHeader>
          </Card>
        </View>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>{copy.showcase.pin}</ContextMenuItem>
        <ContextMenuItem>{copy.shareAction}</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          {copy.showcase.remove}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  leavesOut: ['open', 'defaultOpen'],
})
