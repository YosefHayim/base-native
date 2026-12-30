import { useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CreditCard } from 'touchmade/credit-card'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/credit-card.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface WalletCard {
  company: string
  lastDigits: string
  expiry: string
}

const PHONE_CARD_WIDTH = 256

export function CreditCardShowcase() {
  const [chosenCompany, setChosenCompany] = useState('Northwind')
  const [frozenCompanies, setFrozenCompanies] = useState<string[]>([])
  const [cardWidth, setCardWidth] = useState(PHONE_CARD_WIDTH)
  const isFrozen = frozenCompanies.includes(chosenCompany)

  function measureCard(event: LayoutChangeEvent) {
    setCardWidth(event.nativeEvent.layout.width)
  }

  const chosenCard = copy.showcaseCards.find(function isChosen(card) {
    return card.company == chosenCompany
  })

  function toggleFreeze(shouldFreeze: boolean) {
    const otherCompanies = frozenCompanies.filter(function isOther(company) {
      return company != chosenCompany
    })

    if (shouldFreeze) {
      setFrozenCompanies([...otherCompanies, chosenCompany])
      return
    }

    setFrozenCompanies(otherCompanies)
  }

  function showCardChoice(card: WalletCard) {
    return (
      <Button
        key={card.company}
        entrance="none"
        label={card.company}
        onPress={function chooseCard() {
          setChosenCompany(card.company)
        }}
        size="sm"
        variant={pickChoiceVariant(card.company == chosenCompany)}
      />
    )
  }

  if (chosenCard == null) {
    return null
  }

  return (
    <ShowcaseSheet>
      <View style={styles.choices}>
        {copy.showcaseCards.map(showCardChoice)}
      </View>

      <View
        onLayout={measureCard}
        style={[styles.card, isFrozen && styles.frozenCard]}
      >
        <CrossFade name={chosenCard.company}>
          <CreditCard
            company={chosenCard.company}
            entrance="none"
            expiry={chosenCard.expiry}
            holder={copy.holder}
            lastDigits={chosenCard.lastDigits}
            width={cardWidth}
          />
        </CrossFade>
      </View>

      <View style={styles.setting}>
        <View style={styles.words}>
          <Text style={styles.label}>{copy.showcaseFreeze}</Text>
          <Text style={styles.line}>{pickStatusLine(isFrozen)}</Text>
        </View>
        <Switch
          entrance="none"
          label={copy.showcaseFreeze}
          checked={isFrozen}
          onCheckedChange={toggleFreeze}
        />
      </View>
    </ShowcaseSheet>
  )
}

function pickChoiceVariant(isChosen: boolean) {
  if (isChosen) {
    return 'secondary'
  }

  return 'ghost'
}

function pickStatusLine(isFrozen: boolean) {
  if (isFrozen) {
    return copy.showcaseFrozenLine
  }

  return copy.showcaseActiveLine
}

const styles = StyleSheet.create({
  choices: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  card: {
    alignSelf: 'stretch',
  },
  frozenCard: {
    opacity: 0.4,
  },
  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
