import { SavedCards } from 'touchmade/saved-cards'

import copy from '@/copy/saved-cards.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import {
  dailyCard,
  oldCard,
  walletDay,
  workCard,
} from '@/examples/shop/saved-cards-wallet'

const stageWidth = { width: 300 }

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const savedCardsPlayground = createPlayground({
  control: SavedCards,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/saved-cards': { SavedCards },
  },
  start: (
    <SavedCards
      cards={[dailyCard, workCard, oldCard]}
      label={copy.sampleLabel}
      style={stageWidth}
      today={walletDay}
      undoSeconds={8}
      value="daily"
      onAddPress={exampleApp.opensAnotherScreen}
      onRemove={exampleApp.opensAnotherScreen}
      onRenewPress={exampleApp.opensAnotherScreen}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['value', 'defaultValue'],
  kinds: {
    undoSeconds: { type: 'number', least: 2, most: 20, step: 1 },
    onAddPress: opensScreen,
    onRemove: opensScreen,
    onRenewPress: opensScreen,
  },
  dataTypes: { cards: 'SavedCard[]', value: 'string | null' },
})
