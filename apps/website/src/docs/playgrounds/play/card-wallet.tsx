import { Text, type TextStyle, View, type ViewStyle } from 'react-native'
import { CardWallet, type CardWalletCard } from 'touchmade/card-wallet'

import copy from '@/copy/card-wallet.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const face: ViewStyle = {
  flex: 1,
  justifyContent: 'space-between',
  padding: 14,
}

const pineFace = { ...face, backgroundColor: '#3d5f52' }
const clayFace = { ...face, backgroundColor: '#ad5f47' }
const midnightFace = { ...face, backgroundColor: '#222d42' }
const words: TextStyle = { color: '#ffffff', fontSize: 15, fontWeight: '600' }

const cards: readonly CardWalletCard[] = [
  {
    id: 'train',
    label: copy.cards.train.name,
    content: (
      <View style={pineFace}>
        <Text style={words}>{copy.cards.train.name}</Text>
        <Text style={words}>{copy.cards.train.main}</Text>
      </View>
    ),
  },
  {
    id: 'library',
    label: copy.cards.library.name,
    content: (
      <View style={clayFace}>
        <Text style={words}>{copy.cards.library.name}</Text>
        <Text style={words}>{copy.cards.library.main}</Text>
      </View>
    ),
  },
  {
    id: 'bank',
    label: copy.cards.bank.name,
    content: (
      <View style={midnightFace}>
        <Text style={words}>{copy.cards.bank.name}</Text>
        <Text style={words}>{copy.cards.bank.main}</Text>
      </View>
    ),
  },
]

const stageWidth = { width: 290, maxWidth: '100%' } as const

export const cardWalletPlayground = createPlayground({
  control: CardWallet,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/card-wallet': { CardWallet },
    'react-native': { Text, View },
  },
  start: (
    <CardWallet
      cardHeight={176}
      cards={cards}
      label={copy.walletLabel}
      onValueChange={changesSetting('value')}
      style={stageWidth}
      value={null}
    />
  ),
  leavesOut: ['value', 'defaultValue'],
  kinds: { cardHeight: { type: 'number', least: 140, most: 220, step: 4 } },
  dataTypes: { cards: 'CardWalletCard[]', value: 'string | null' },
})
