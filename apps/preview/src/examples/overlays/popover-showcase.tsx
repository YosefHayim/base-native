import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from 'touchmade/popover'

import copy from '@/copy/popover.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const BILL_TOTAL = 96
const PARTY_SIZES = [2, 3, 4]

export function PopoverShowcase() {
  const [people, setPeople] = useState(2)

  function showPartySize(partySize: number) {
    function handleSizePress() {
      setPeople(partySize)
    }

    let variant: 'primary' | 'outline' = 'outline'

    if (partySize == people) {
      variant = 'primary'
    }

    return (
      <Button
        entrance="none"
        key={partySize}
        label={String(partySize)}
        variant={variant}
        onPress={handleSizePress}
      />
    )
  }

  const share = BILL_TOTAL / people
  const shareWords = `$${share.toFixed(2)} ${copy.showcase.each}`

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.line}>{copy.showcase.bill}</Text>
        <Text style={styles.share}>{shareWords}</Text>
      </View>

      <Popover entrance="none">
        <PopoverTrigger style={styles.trigger}>
          <Text style={styles.triggerWords}>{copy.showcase.trigger}</Text>
        </PopoverTrigger>

        <PopoverContent align="start">
          <View style={styles.card}>
            <PopoverHeader>
              <PopoverTitle>{copy.showcase.heading}</PopoverTitle>
              <PopoverDescription>{copy.showcase.hint}</PopoverDescription>
            </PopoverHeader>

            <View style={styles.sizes}>{PARTY_SIZES.map(showPartySize)}</View>
          </View>
        </PopoverContent>
      </Popover>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  share: {
    color: design.foreground,
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  trigger: {
    justifyContent: 'center',
    height: design.controlHeight,
    paddingHorizontal: design.buttonPaddingHorizontal,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
  triggerWords: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  card: {
    gap: 12,
  },
  sizes: {
    flexDirection: 'row',
    gap: 8,
  },
})
