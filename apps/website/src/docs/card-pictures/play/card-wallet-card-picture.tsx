import { CardWallet } from 'touchmade/card-wallet'

import copy from '@/copy/card-wallet.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { everydayCards } from '@/examples/play/card-wallet-showcase'

export function CardWalletCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={CARD_PICTURE_WALLET_HEIGHT}
      cardPictureWidth={CARD_PICTURE_WALLET_WIDTH}
    >
      <CardWallet
        cards={everydayCards}
        defaultValue="train"
        label={copy.walletLabel}
        words={{ putBack: copy.putBack }}
      />
    </FittedCardPicture>
  )
}

// Four cards of 176, their pocket and the room above them.
const CARD_PICTURE_WALLET_HEIGHT = 303
const CARD_PICTURE_WALLET_WIDTH = 292
