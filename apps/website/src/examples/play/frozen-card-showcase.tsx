import { useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native'
import { CreditCard } from 'touchmade/credit-card'
import { design } from 'touchmade/design'
import { FrozenCard } from 'touchmade/frozen-card'

import copy from '@/copy/frozen-card.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const PHONE_CARD_WIDTH = 256

export function FrozenCardShowcase() {
  const [isFrozen, setIsFrozen] = useState(false)
  const [cardWidth, setCardWidth] = useState(PHONE_CARD_WIDTH)

  function measureCard(event: LayoutChangeEvent) {
    setCardWidth(event.nativeEvent.layout.width)
  }

  let line = copy.showcase.clear

  if (isFrozen) {
    line = copy.showcase.frozen
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcase.heading}</Text>
        <Text style={styles.line}>{line}</Text>
      </View>

      <View onLayout={measureCard}>
        <FrozenCard
          frozen={isFrozen}
          label={copy.showcase.label}
          onFrozenChange={setIsFrozen}
        >
          <CreditCard
            company={copy.showcase.company}
            entrance="none"
            expiry={copy.showcase.expiry}
            holder={copy.showcase.holder}
            lastDigits={copy.showcase.lastDigits}
            width={cardWidth}
          />
        </FrozenCard>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
