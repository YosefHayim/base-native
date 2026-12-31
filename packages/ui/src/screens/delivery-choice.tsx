import { type StyleProp, View, type ViewStyle } from 'react-native'

import { type CheckoutChoice, CheckoutChoiceRow } from './checkout-choice-row'
import { type CheckoutWords, useCheckoutWords } from './checkout-screen/words'

interface DeliveryChoiceProps {
  // Null when nothing is chosen yet.
  address: CheckoutChoice | null
  delivery: CheckoutChoice | null
  // They open your own screens.
  onAddress: () => void
  onDelivery: () => void
  // Says below its row that this still has to be chosen.
  missing?: 'address' | 'delivery' | null
  // Holds the rows while a payment is on its way.
  locked?: boolean
  words?: Partial<CheckoutWords> | undefined
  style?: StyleProp<ViewStyle>
}

// Where the order goes, and how it gets there.
export function DeliveryChoice({
  address,
  delivery,
  onAddress,
  onDelivery,
  missing = null,
  locked = false,
  words: passedWords,
  style,
}: DeliveryChoiceProps) {
  const words = useCheckoutWords(passedWords)

  return (
    <View style={style}>
      <CheckoutChoiceRow
        choice={address}
        emptyTitle={words.addAddress}
        isLocked={locked}
        isMissing={missing == 'address'}
        missingWords={words.addressMissing}
        sign="place"
        onPress={onAddress}
      />
      <CheckoutChoiceRow
        choice={delivery}
        emptyTitle={words.addDelivery}
        isLocked={locked}
        isMissing={missing == 'delivery'}
        missingWords={words.deliveryMissing}
        sign="calendar"
        onPress={onDelivery}
      />
    </View>
  )
}
