import { CardWallet } from 'base-native/card-wallet'

import copy from '@/copy/card-wallet.json'

import { createPlayground } from '../playground-section/playground'

export const cardWalletPlayground = createPlayground({
  control: CardWallet,
  apiRows: copy.api,
  importsByPath: {
    'base-native/card-wallet': { CardWallet },
  },
  start: <CardWallet />,
})
