import { SavedCards } from 'base-native/saved-cards'

import copy from '@/copy/saved-cards.json'
import {
  dailyCard,
  oldCard,
  walletDay,
  workCard,
} from '@/pages/saved-cards-wallet'

import { exampleApp } from '../example-app'
import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const stageWidth = { width: 300 }

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const savedCardsPlayground = createPlayground({
  control: SavedCards,
  apiRows: copy.api,
  importsByPath: {
    'base-native/saved-cards': { SavedCards },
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
