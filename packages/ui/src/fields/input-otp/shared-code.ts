import { createContext, useContext } from 'react'
import type { Animated } from 'react-native'

export interface CodeFieldShared {
  code: string
  isFocused: boolean
  maxLength: number
  isInvalid: boolean
  isSuccess: boolean
  // How much of the answer has been shown, from 0 to 1.
  rightAnswer: Animated.Value
  wrongAnswer: Animated.Value
}

export const SharedCodeField = createContext<CodeFieldShared | null>(null)

export function useSharedCode(): CodeFieldShared {
  const shared = useContext(SharedCodeField)

  if (shared == null) {
    throw new Error('InputOTPSlot must sit inside InputOTP')
  }

  return shared
}
