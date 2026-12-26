import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
  ActionSheetTrigger,
} from 'base-native/action-sheet'
import { Item, ItemContent, ItemTitle } from 'base-native/item'

import copy from '@/copy/action-sheet.json'

import { createPlayground } from '../playground-section/playground'

export const actionSheetPlayground = createPlayground({
  control: ActionSheet,
  apiRows: copy.api,
  importsByPath: {
    'base-native/action-sheet': {
      ActionSheet,
      ActionSheetCancel,
      ActionSheetChoice,
      ActionSheetGroup,
      ActionSheetPanel,
      ActionSheetTrigger,
    },
    'base-native/item': { Item, ItemContent, ItemTitle },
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
