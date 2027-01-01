import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  type ProductChoice,
  ProductOptions,
  type ProductVariant,
} from 'touchmade/product-options'

import copy from '@/copy/product-options.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { apronOptions, apronVariants } from './product-options-shop'

const FIRST_CHOICE = { color: 'moss', size: 'm', material: 'linen' }

export function ProductOptionsShowcase() {
  const [canBuy, setCanBuy] = useState(true)
  const [isInBag, setIsInBag] = useState(false)

  function followChoice(
    _choice: ProductChoice,
    variant: ProductVariant | null,
  ) {
    setCanBuy(variant != null && variant.stock != 0)
    setIsInBag(false)
  }

  let buttonLabel = copy.showcaseAdd

  if (isInBag) {
    buttonLabel = copy.showcaseAdded
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.note}>{copy.showcaseNote}</Text>
      </View>

      <ProductOptions
        currency="USD"
        defaultValue={FIRST_CHOICE}
        entrance="none"
        locale={copy.locale}
        options={apronOptions}
        variants={apronVariants}
        onTellMe={rememberWhoAsked}
        onValueChange={followChoice}
      />

      <Button
        disabled={canBuy == false}
        entrance="none"
        label={buttonLabel}
        size="lg"
        style={styles.button}
        onPress={function addToBag() {
          setIsInBag(true)
        }}
      />
    </ShowcaseSheet>
  )
}

// A real shop writes the address down here.
function rememberWhoAsked() {}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    alignSelf: 'stretch',
  },
})
