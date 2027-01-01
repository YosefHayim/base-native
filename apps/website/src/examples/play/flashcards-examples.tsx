import { Flag } from 'touchmade/flag'
import { type FlashcardAnswer, Flashcards } from 'touchmade/flashcards'

import copy from '@/copy/flashcards.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const answersInTheMiddle: FlashcardAnswer[] = [
  { id: 'bill', knew: true },
  { id: 'change', knew: false },
  { id: 'cash', knew: true },
  { id: 'receipt', knew: true },
  { id: 'together', knew: false },
]

const answersToTheEnd: FlashcardAnswer[] = [
  ...answersInTheMiddle,
  { id: 'change', knew: false },
  { id: 'together', knew: true },
  { id: 'change', knew: true },
]

export function FlashcardsExamples() {
  const flagCards = copy.ownCards.map(function addFlag(card) {
    return {
      ...card,
      frontContent: <Flag code={card.id} entrance="none" size="xl" />,
    }
  })

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <Flashcards cards={copy.longCards} />
        </ExampleCase>

        <ExampleCase api={copy.ownApi} name={copy.ownName} span="half">
          <Flashcards cards={flagCards} />
        </ExampleCase>

        <ExampleCase api={copy.middleApi} name={copy.middleName} span="half">
          <Flashcards
            cards={copy.showcaseCards}
            defaultValue={answersInTheMiddle}
          />
        </ExampleCase>

        <ExampleCase api={copy.endApi} name={copy.endName} span="half">
          <Flashcards
            cards={copy.showcaseCards}
            defaultValue={answersToTheEnd}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
