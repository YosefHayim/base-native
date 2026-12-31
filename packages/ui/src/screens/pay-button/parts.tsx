import type { RefObject } from 'react'
import type { StyleProp, ViewInstance, ViewStyle } from 'react-native'

import type { CheckoutPayment } from '../checkout-payment'
import type { CheckoutWords } from '../checkout-screen/words'

export interface PayButtonProps {
  // Already written, such as $84.20.
  amount: string
  // Where the payment stands. Nothing was tried yet without it.
  payment?: CheckoutPayment | undefined
  // What happened, in words. The focus goes there after a press.
  newsRef?: RefObject<ViewInstance | null> | undefined
  // What the amount was before the last change.
  amountBefore?: string | null
  // Something is missing, or there is no connection.
  problem?: string | null
  // One line below the button, such as what somebody agrees to.
  note?: string | undefined
  words?: Partial<CheckoutWords> | undefined
  onPay: () => void
  onCheckAgain?: (() => void) | undefined
  onOtherPayment?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

interface NewsRequest {
  status: CheckoutPayment['status']
  problem: string | null
  amountBefore: string | null
}

// A new name makes the words above the button change softly.
export function pickNewsName({ status, problem, amountBefore }: NewsRequest) {
  if (status == 'paying') {
    return 'paying'
  }

  if (problem != null) {
    return `problem ${problem}`
  }

  if (status == 'ready') {
    return `before ${amountBefore}`
  }

  return status
}
