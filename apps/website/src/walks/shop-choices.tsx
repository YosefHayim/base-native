import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import {
  type Address,
  type AddressField,
  AddressSearch,
  listMissingParts,
} from 'touchmade/address-search'
import type { Design } from 'touchmade/design'
import { useStyles } from 'touchmade/design-provider'
import type { OrderLine } from 'touchmade/parts/order-summary-sums'
import { ScreenButton } from 'touchmade/parts/screen-button'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { SavedCards } from 'touchmade/saved-cards'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { Text } from 'touchmade/text'

import {
  cards,
  deliveries,
  searchAddresses,
  shopWords,
  writeAmount,
} from './shop-data'
import { readDeliveryCents } from './shop-rules'
import type { Shop } from './use-shop'

interface ChoiceScreenProps {
  shop: Shop
  insets: ScreenInsets
  // Leads back to the checkout, also after something was chosen.
  onBack: () => void
}

const addressFields: readonly AddressField[] = [
  { part: 'street', label: shopWords.street },
  { part: 'extra', label: shopWords.extra, optional: true },
  { part: 'city', label: shopWords.city, width: 'half' },
  { part: 'postalCode', label: shopWords.postalCode, width: 'half' },
]

export function AddressScreen({ shop, insets, onBack }: ChoiceScreenProps) {
  const styles = useStyles(createStyles)
  const { addresses, address, typedAddress } = shop
  const isFinished =
    typedAddress != null &&
    listMissingParts(typedAddress, addressFields).length == 0

  function takeTypedAddress() {
    if (typedAddress != null) {
      shop.addAddress(writeAddress(typedAddress))
      onBack()
    }
  }

  return (
    <ScreenFrame
      footer={
        typedAddress != null && (
          <ScreenButton
            disabled={isFinished == false}
            label={shopWords.useAddress}
            onPress={takeTypedAddress}
          />
        )
      }
      insets={insets}
      title={shopWords.address}
      onBack={onBack}
    >
      <View accessibilityRole="radiogroup">
        <ScreenRowGroup>
          {addresses.map(function showAddress({ id, title, line }) {
            return (
              <ScreenRow
                key={id}
                line={line}
                selected={id == address?.id}
                title={title}
                onPress={function choose() {
                  shop.chooseAddress(id)
                  onBack()
                }}
              />
            )
          })}
        </ScreenRowGroup>
      </View>

      <View style={styles.part}>
        <Text accessibilityRole="header" style={styles.partTitle}>
          {shopWords.otherAddress}
        </Text>
        <AddressSearch
          entrance="none"
          fields={addressFields}
          label={shopWords.findAddress}
          placeholder={shopWords.addressExample}
          value={typedAddress}
          onSearch={searchAddresses}
          onValueChange={shop.typeAddress}
        />
      </View>
    </ScreenFrame>
  )
}

function writeAddress({ street, extra, city, postalCode }: Address) {
  const parts = [street, extra, city].filter(function isFilledIn(part) {
    return part.trim() != ''
  })

  return {
    id: `${postalCode} ${extra}`,
    title: shopWords.addressOwner,
    line: parts.join(', '),
  }
}

export function DeliveryScreen({ shop, insets, onBack }: ChoiceScreenProps) {
  const { checkout, deliveryId } = shop

  return (
    <ScreenFrame
      insets={insets}
      title={shopWords.deliveryTitle}
      onBack={onBack}
    >
      <View accessibilityRole="radiogroup">
        <ScreenRowGroup>
          {deliveries.map(function showDelivery({ id, title, line }) {
            return (
              <ScreenRow
                key={id}
                line={line}
                selected={id == deliveryId}
                title={title}
                value={writeDeliveryPrice(id, checkout.items)}
                onPress={function choose() {
                  shop.chooseDelivery(id)
                  onBack()
                }}
              />
            )
          })}
        </ScreenRowGroup>
      </View>
    </ScreenFrame>
  )
}

function writeDeliveryPrice(deliveryId: string, lines: readonly OrderLine[]) {
  const cents = readDeliveryCents(deliveryId, lines)

  if (cents == 0) {
    return shopWords.free
  }

  return writeAmount(cents)
}

export function PaymentScreen({ shop, insets, onBack }: ChoiceScreenProps) {
  const [chosenId, setChosenId] = useState(shop.cardId)

  return (
    <ScreenFrame
      footer={
        <ScreenButton
          disabled={chosenId == null}
          label={shopWords.useCard}
          onPress={function takeCard() {
            shop.chooseCard(chosenId)
            onBack()
          }}
        />
      }
      insets={insets}
      title={shopWords.payment}
      onBack={onBack}
    >
      <SavedCards
        cards={cards}
        entrance="none"
        label={shopWords.cards}
        value={chosenId}
        onValueChange={setChosenId}
      />
    </ScreenFrame>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    part: {
      gap: 14,
    },
    partTitle: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '700',
      letterSpacing: -0.4,
      lineHeight: 26,
    },
  })

  return styles
}
