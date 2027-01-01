import { useState } from 'react'
import { type SavedCard, SavedCards } from 'touchmade/saved-cards'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'

import copy from '@/copy/saved-cards.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'

import {
  dailyCard,
  freshCard,
  oldCard,
  walletDay,
  workCard,
} from './saved-cards-wallet'

export function SavedCardsShowcase() {
  const [cards, setCards] = useState<readonly SavedCard[]>([
    dailyCard,
    workCard,
    oldCard,
  ])
  const [cardId, setCardId] = useState<string | null>(dailyCard.id)
  const [status, setStatus] = useState<ButtonStatus>('idle')

  function addFreshCard() {
    setCards([...cards, freshCard])
    setCardId(freshCard.id)
  }

  async function removeCard(removedId: string) {
    await waitLikeANetwork()

    setCards(function dropCard(cardsBefore) {
      return cardsBefore.filter(function staysThere(card) {
        return card.id != removedId
      })
    })
  }

  function renewCard(renewedId: string) {
    const renewedCards = cards.map(function renew(card) {
      if (card.id == renewedId) {
        return { ...card, expiryYear: 2032 }
      }

      return card
    })

    setCards(renewedCards)
  }

  async function pay() {
    setStatus('loading')
    await waitLikeANetwork()
    setStatus('done')
  }

  let addCard: { onAddPress?: () => void } = { onAddPress: addFreshCard }
  let payLabel = copy.pay

  if (cards.includes(freshCard)) {
    addCard = {}
  }

  if (cardId == null) {
    payLabel = copy.choose
  }

  return (
    <ShowcaseSheet>
      <SavedCards
        {...addCard}
        cards={cards}
        entrance="none"
        label={copy.sampleLabel}
        today={walletDay}
        value={cardId}
        onRemove={removeCard}
        onRenewPress={renewCard}
        onValueChange={setCardId}
      />

      <StatusButton
        disabled={cardId == null}
        words={{ finished: copy.paid }}
        entrance="none"
        label={payLabel}
        size="lg"
        status={status}
        onPress={pay}
        onStatusChange={setStatus}
      />
    </ShowcaseSheet>
  )
}
