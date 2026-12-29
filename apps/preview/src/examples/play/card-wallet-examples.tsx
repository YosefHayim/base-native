import { CardWallet, type CardWalletCard } from 'touchmade/card-wallet'

import copy from '@/copy/card-wallet.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  cardColors,
  everydayCards,
  PlainCard,
} from '@/examples/play/card-wallet-showcase'

interface PlainCardWords {
  id: string
  name: string
  kind: string
}

export function CardWalletExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.startNote} title={copy.startTitle}>
        <ExampleCase api={copy.outApi} name={copy.outName} span="half">
          <CardWallet
            cards={everydayCards}
            defaultValue="library"
            label={copy.walletLabel}
            words={{ putBack: copy.putBack }}
          />
        </ExampleCase>

        <ExampleCase api={copy.primaryApi} name={copy.primaryName} span="half">
          <CardWallet
            cards={everydayCards}
            label={copy.walletLabel}
            words={{ putBack: copy.putBack }}
            variant="primary"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.countNote} title={copy.countTitle}>
        <ExampleCase api={copy.twoApi} name={copy.twoName} span="half">
          <CardWallet
            cardHeight={132}
            cards={roomCards}
            label={copy.twoLabel}
            words={{ putBack: copy.putBack }}
          />
        </ExampleCase>

        <ExampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <CardWallet
            cards={loyaltyCards}
            label={copy.manyLabel}
            words={{ putBack: copy.putBack }}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const plainColors = [
  cardColors.midnight,
  cardColors.sand,
  cardColors.pine,
  cardColors.clay,
]

function createPlainCard(
  words: PlainCardWords,
  position: number,
): CardWalletCard {
  const colorPosition = position % plainColors.length
  const colors = plainColors[colorPosition] ?? cardColors.midnight

  return {
    id: words.id,
    label: words.name,
    content: <PlainCard colors={colors} kind={words.kind} name={words.name} />,
  }
}

const roomCards = copy.rooms.map(createPlainCard)
const loyaltyCards = copy.loyalty.map(createPlainCard)
