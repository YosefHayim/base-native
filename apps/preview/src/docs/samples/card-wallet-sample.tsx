import { CardWallet } from 'touchmade/card-wallet'

import copy from '@/copy/card-wallet.json'
import { everydayCards } from '@/pages/card-wallet-showcase'

import { FittedSample } from './sample-frame'

export function CardWalletSample() {
  return (
    <FittedSample
      sampleHeight={SAMPLE_WALLET_HEIGHT}
      sampleWidth={SAMPLE_WALLET_WIDTH}
    >
      <CardWallet
        cards={everydayCards}
        defaultValue="train"
        label={copy.walletLabel}
        words={{ putBack: copy.putBack }}
      />
    </FittedSample>
  )
}

// Four cards of 176, their pocket and the room above them.
const SAMPLE_WALLET_HEIGHT = 303
const SAMPLE_WALLET_WIDTH = 292
