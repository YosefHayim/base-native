import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { CartScreen } from 'touchmade/cart-screen'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { hebrew } from 'touchmade/kit/languages/hebrew'
import { createLanguage } from 'touchmade/language'
import { PotteryPicture } from '@/components/screens/search-screen/pictures'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'
import { PhoneStage } from '@/docs/stages/phone-stage'

import cartWords from './cart-words.json'
import { Choices } from './choices'
import words from './words.json'

const { devices } = words

const PHONE_WIDTH = 272

const englishShop = {
  ...cartWords.english,
  direction: 'ltr' as const,
  language: createLanguage({ locale: 'en-IE' }),
}

const hebrewShop = {
  ...cartWords.hebrew,
  direction: 'rtl' as const,
  language: createLanguage(hebrew),
}

type Shop = typeof englishShop | typeof hebrewShop

const languageChoices = [
  { id: 'ltr', title: englishShop.name },
  { id: 'rtl', title: hebrewShop.name, language: 'he' },
]

// One cart on three devices, in a language of each direction.
export function CartOnDevices() {
  const [chosenId, setChosenId] = useState('ltr')
  let shop: Shop = englishShop

  if (chosenId == 'rtl') {
    shop = hebrewShop
  }

  return (
    <>
      <Choices
        choices={languageChoices}
        chosenId={chosenId}
        label={devices.language}
        onChoose={setChosenId}
      />

      <div id="compare-devices">
        <PhoneStage device="iphone" width={PHONE_WIDTH}>
          <Cart key={chosenId} shop={shop} />
        </PhoneStage>

        <div id="compare-browser">
          <div aria-hidden="true" id="compare-browser-bar">
            <i />
            <i />
            <i />
            <span>{devices.browserTitle}</span>
          </div>
          <div id="compare-browser-page">
            <Cart key={chosenId} shop={shop} />
          </div>
        </div>

        <PhoneStage device="android" width={PHONE_WIDTH}>
          <Cart key={chosenId} shop={shop} />
        </PhoneStage>
      </div>
    </>
  )
}

const styles = StyleSheet.create({ wholePlace: { flex: 1 } })

function Cart({ shop }: { shop: Shop }) {
  const items = shop.items.map(function addPicture(product) {
    return {
      ...product,
      picture: (
        <div className="compare-product">
          <PotteryPicture form={product.id} glaze={product.glaze} />
        </div>
      ),
    }
  })

  return (
    <DesignProvider language={shop.language}>
      <DirectionProvider
        direction={shop.direction}
        entrance="none"
        style={styles.wholePlace}
      >
        <CartScreen
          currency={shop.currency}
          defaultItems={items}
          onCheckout={waitLikeANetwork}
          words={shop.words}
        />
      </DirectionProvider>
    </DesignProvider>
  )
}
