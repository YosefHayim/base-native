import { Item, ItemContent, ItemTitle } from 'base-native/item'
import { ThumbMenu } from 'base-native/thumb-menu'

import copy from '@/copy/thumb-menu.json'

import { createPlayground } from '../playground-section/playground'

const cardWidth = { width: 240 }

export const thumbMenuPlayground = createPlayground({
  control: ThumbMenu,
  apiRows: copy.api,
  importsByPath: {
    'base-native/thumb-menu': { ThumbMenu },
    'base-native/item': { Item, ItemContent, ItemTitle },
  },
  dataTypes: { actions: 'ThumbMenuAction[]' },
  start: (
    <ThumbMenu
      actions={[
        { id: 'reply', label: copy.reply },
        { id: 'copy', label: copy.copy },
        { id: 'delete', label: copy.delete, destructive: true },
      ]}
      label={copy.messageName}
      onAction={ignoreAction}
      style={cardWidth}
    >
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>{copy.file}</ItemTitle>
        </ItemContent>
      </Item>
    </ThumbMenu>
  ),
})

function ignoreAction() {}
