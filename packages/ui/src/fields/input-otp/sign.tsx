import { Animated, type StyleProp, type ViewStyle } from 'react-native'

import { CheckIcon } from '../../icons/single/check-glyph'
import { CloseIcon } from '../../icons/single/close-glyph'
import { readSignPop } from './answer'
import { useSharedCode } from './shared-code'

interface CodeSignProps {
  // The slot it is in. Only the last one shows it.
  index: number
  color: string
  style: StyleProp<ViewStyle>
}

// The sign on the last slot, a check or a cross. So right and wrong differ by
// more than their color.
export function CodeSign({ index, style, color }: CodeSignProps) {
  const { maxLength, isSuccess, isInvalid, rightAnswer, wrongAnswer } =
    useSharedCode()

  if (index != maxLength - 1) {
    return null
  }

  if (isInvalid) {
    return (
      <Animated.View style={[style, readSignPop(wrongAnswer)]}>
        <CloseIcon color={color} strokeWidth={SIGN_LINE} width={SIGN_SIDE} />
      </Animated.View>
    )
  }

  if (isSuccess) {
    return (
      <Animated.View style={[style, readSignPop(rightAnswer)]}>
        <CheckIcon color={color} strokeWidth={SIGN_LINE} width={SIGN_SIDE} />
      </Animated.View>
    )
  }

  return null
}

const SIGN_SIDE = 12
const SIGN_LINE = 3.5
