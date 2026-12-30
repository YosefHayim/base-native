import { type StyleProp, View, type ViewStyle } from 'react-native'

import { type CheckoutChoice, CheckoutChoiceRow } from './checkout-choice-row'
import { type CheckoutWords, useCheckoutWords } from './checkout-screen-words'

interface PaymentChoiceProps {
  // Null when nothing is chosen yet.
  payment: CheckoutChoice | null
  // Opens your own screen.
  onPayment: () => void
  // Says below the row that this still has to be chosen.
  missing?: boolean
  // Holds the row while a payment is on its way.
  locked?: boolean
  words?: Partial<CheckoutWords> | undefined
  style?: StyleProp<ViewStyle>
}

// How the order is paid.
export function PaymentChoice({
  payment,
  onPayment,
  missing = false,
  locked = false,
  words: passedWords,
  style,
}: PaymentChoiceProps) {
  const words = useCheckoutWords(passedWords)

  return (
    <View style={style}>
      <CheckoutChoiceRow
        choice={payment}
        emptyTitle={words.addPayment}
        isLocked={locked}
        isMissing={missing}
        missingWords={words.paymentMissing}
        sign="card"
        onPress={onPayment}
      />
    </View>
  )
}
