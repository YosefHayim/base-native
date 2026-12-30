import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import type { ButtonStatus } from '../buttons/status-button'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import {
  type Coupon,
  type CouponAnswer,
  readProblem,
  tidyCode,
} from './coupon-field-rules'
import { writeMoney } from './money-text'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    couponField: CouponFieldWords
  }
}

export interface CouponFieldWords {
  // Over the field, unless it has its own label.
  couponCode: string
  add: string
  apply: string
  checking: string
  removeCode: (code: string) => string
  codeRemoved: (code: string) => string
  wrong: string
  expired: string
  // The check itself did not work, such as without a connection.
  failed: string
  savings: (amount: string) => string
}

export interface CouponFieldProps {
  // The three letters of the currency that is saved.
  currency: string
  // Asks your server about a code. Its answer says what the code saves.
  onCheck: (code: string) => Promise<CouponAnswer> | CouponAnswer
  value?: Coupon | null
  defaultValue?: Coupon | null
  onValueChange?: (coupon: Coupon | null) => void
  // Closed it is one quiet line, so nobody leaves to look for a code.
  defaultOpen?: boolean
  // What your app found out later, such as when the cart changed. An applied
  // coupon then says it in place of its savings.
  error?: string | undefined
  label?: string
  locale?: string
  words?: SomeWords<CouponFieldWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type CouponView = 'closed' | 'field' | 'ticket'

// Which of the three views shows, and what checking and removing a code do.
export function useCouponField({
  currency,
  onCheck,
  value,
  defaultValue = null,
  onValueChange,
  defaultOpen = false,
  error,
  label,
  locale: passedLocale,
  words: passedWords,
}: CouponFieldProps) {
  const locale = useLocale(passedLocale)
  const words = useWords('couponField', englishWords, passedWords)

  const [coupon, changeCoupon] = useOwnValue(value, defaultValue, onValueChange)
  const [isOpen, setIsOpen] = useState(defaultOpen)
  // Only for somebody who asked for the field, not for one that is just there.
  const [wantsKeyboard, setWantsKeyboard] = useState(false)
  const [typedCode, setTypedCode] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const [isChecking, setIsChecking] = useState(false)
  const [spokenWords, setSpokenWords] = useState('')

  const view = pickView(coupon, isOpen)
  let ticketProblem = ''

  if (coupon != null && error != null) {
    ticketProblem = `${coupon.code}, ${error}`
  }

  function writeSavings(cents: number) {
    return words.savings(writeMoney({ cents, currency, locale }))
  }

  function openField() {
    setIsOpen(true)
    setWantsKeyboard(true)
  }

  function handleType(nextCode: string) {
    if (isChecking) {
      return
    }

    setTypedCode(nextCode)
    setProblem(null)
  }

  async function checkCode() {
    const code = tidyCode(typedCode)

    if (code == '' || isChecking) {
      return
    }

    setTypedCode(code)
    setProblem(null)
    setIsChecking(true)

    try {
      const answer = await onCheck(code)

      showAnswer(code, answer)
    } catch {
      setProblem(words.failed)
    }

    setIsChecking(false)
  }

  function showAnswer(code: string, answer: CouponAnswer) {
    if (answer.status != 'applied') {
      setProblem(
        readProblem(answer, {
          wrongLabel: words.wrong,
          expiredLabel: words.expired,
        }),
      )
      return
    }

    const { savings, description } = answer

    if (description == null) {
      changeCoupon({ code, savings })
    } else {
      changeCoupon({ code, savings, description })
    }

    setSpokenWords(`${code}, ${writeSavings(savings)}`)
  }

  // The code goes back into the field, so a slip costs one press and no typing.
  function removeCoupon() {
    if (coupon == null) {
      return
    }

    setTypedCode(coupon.code)
    setProblem(null)
    setIsOpen(true)
    setWantsKeyboard(false)
    setSpokenWords(words.codeRemoved(coupon.code))
    changeCoupon(null)
  }

  let ticket = null

  if (coupon != null) {
    ticket = {
      code: coupon.code,
      description: coupon.description,
      problem: error,
      removeLabel: words.removeCode(coupon.code),
      savings: writeSavings(coupon.savings),
      onRemove: removeCoupon,
    }
  }

  return {
    view,
    words,
    openField,
    field: {
      autoCapitalize: 'characters' as const,
      autoComplete: 'off' as const,
      autoCorrect: false,
      autoFocus: wantsKeyboard,
      label: label ?? words.couponCode,
      problem: problem ?? error,
      returnKeyType: 'done' as const,
      spellCheck: false,
      submitBehavior: 'submit' as const,
      value: typedCode,
      onChangeText: handleType,
      onSubmitEditing: checkCode,
    },
    applyButton: {
      disabled: tidyCode(typedCode) == '',
      label: words.apply,
      words: { loading: words.checking },
      status: pickButtonStatus(isChecking),
      onPress: checkCode,
    },
    ticket,
    spokenWords,
    ticketProblem,
  }
}

const englishWords = {
  couponCode: 'Coupon code',
  add: 'Add a coupon',
  apply: 'Apply',
  wrong: 'We don’t know this code. Check the letters and try again.',
  expired: 'This code has ended.',
  failed: 'The code could not be checked. Try again.',
  savings(amount: string) {
    return `You save ${amount}`
  },
  // Only heard, with a screen reader.
  checking: 'Checking the code',
  removeCode(code: string) {
    return `Remove ${code}`
  },
  codeRemoved(code: string) {
    return `${code} removed`
  },
}

function pickView(coupon: Coupon | null, isOpen: boolean): CouponView {
  if (coupon != null) {
    return 'ticket'
  }

  if (isOpen) {
    return 'field'
  }

  return 'closed'
}

function pickButtonStatus(isChecking: boolean): ButtonStatus {
  if (isChecking) {
    return 'loading'
  }

  return 'idle'
}

interface CouponAddLineProps {
  label: string
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function CouponAddLine({
  label,
  onPress,
  style,
  pressedStyle,
  children,
}: CouponAddLineProps) {
  function pickLineLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLineLook}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}
