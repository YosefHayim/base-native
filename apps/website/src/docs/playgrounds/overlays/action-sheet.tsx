import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
  ActionSheetTrigger,
} from 'touchmade/action-sheet'
import { Item, ItemContent, ItemTitle } from 'touchmade/item'

import copy from '@/copy/action-sheet.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const actionSheetPlayground = createPlayground({
  control: ActionSheet,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/action-sheet': {
      ActionSheet,
      ActionSheetCancel,
      ActionSheetChoice,
      ActionSheetGroup,
      ActionSheetPanel,
      ActionSheetTrigger,
    },
    'touchmade/item': { Item, ItemContent, ItemTitle },
  },
  start: (
    <ActionSheet>
      <ActionSheetTrigger>
        <Item variant="outline">
          <ItemContent>
            <ItemTitle>{copy.trigger}</ItemTitle>
          </ItemContent>
        </Item>
      </ActionSheetTrigger>
      <ActionSheetPanel>
        <ActionSheetGroup title={copy.photoTitle} description={copy.photoNote}>
          <ActionSheetChoice label={copy.share} />
          <ActionSheetChoice label={copy.keep} />
          <ActionSheetChoice label={copy.remove} variant="destructive" />
        </ActionSheetGroup>
        <ActionSheetCancel label={copy.cancel} />
      </ActionSheetPanel>
    </ActionSheet>
  ),
  // Left closed, the code would hold a state it never reads.
  leavesOut: ['open'],
  alsoTries: ['ActionSheetGroup title', 'ActionSheetGroup description'],
})
