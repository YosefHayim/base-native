import { Flag } from 'touchmade/flag'
import { type FlashcardAnswer, Flashcards } from 'touchmade/flashcards'

import copy from '@/copy/flashcards.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function FlashcardsPreview() {
  const flagCards = copy.ownCards.map(function addFlag(card) {
    return {
      ...card,
      frontContent: <Flag code={card.id} entrance="none" size="xl" />,
    }
  })

  return (
    <SampleBoard>
      <SampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <SampleCase api={copy.longApi} name={copy.longName} span="half">
          <Flashcards cards={copy.longCards} />
        </SampleCase>

        <SampleCase api={copy.ownApi} name={copy.ownName} span="half">
          <Flashcards cards={flagCards} />
        </SampleCase>

        <SampleCase api={copy.middleApi} name={copy.middleName} span="half">
          <Flashcards
            cards={copy.showcaseCards}
            defaultValue={answersInTheMiddle}
          />
        </SampleCase>

        <SampleCase api={copy.endApi} name={copy.endName} span="half">
          <Flashcards
            cards={copy.showcaseCards}
            defaultValue={answersToTheEnd}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
