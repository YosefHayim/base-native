import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import { Button, type ButtonStatus } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { ScreenField } from '../screens/screen-field'
import {
  type Coupon,
  type CouponAnswer,
  readProblem,
  tidyCode,
} from './coupon-field-rules'
import { CouponTicket } from './coupon-field-ticket'
import { writeMoney } from './money-text'

export type { Coupon, CouponAnswer } from './coupon-field-rules'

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

interface CouponFieldProps {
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

interface AddLineProps {
  label: string
  onPress: () => void
}

type CouponView = 'closed' | 'field' | 'ticket'

export function CouponField({
  currency,
  onCheck,
  value,
  defaultValue = null,
  onValueChange,
  defaultOpen = false,
  error,
  label,
  locale: ownLocale,
  words: ownWords,
  style,
  entrance,
}: CouponFieldProps) {
  const looks = useLooks(describeLooks)
  const locale = useLocale(ownLocale)
  const words = useWords('couponField', englishWords, ownWords)

  const [storedCoupon, setStoredCoupon] = useState(defaultValue)
  const [isOpen, setIsOpen] = useState(defaultOpen)
  // Only for somebody who asked for the field, not for one that is just there.
  const [wantsKeyboard, setWantsKeyboard] = useState(false)
  const [typedCode, setTypedCode] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const [isChecking, setIsChecking] = useState(false)
  const [spokenWords, setSpokenWords] = useState('')

  const coupon = pickCoupon(value, storedCoupon)
  const view = pickView(coupon, isOpen)
  let ticketProblem = ''

  if (coupon != null && error != null) {
    ticketProblem = `${coupon.code}, ${error}`
  }

  function writeSavings(cents: number) {
    return words.savings(writeMoney({ cents, currency, locale }))
  }

  function changeCoupon(nextCoupon: Coupon | null) {
    setStoredCoupon(nextCoupon)
    onValueChange?.(nextCoupon)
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

  function showView() {
    switch (view) {
      case 'closed':
        return <AddLine label={words.add} onPress={openField} />

      case 'field':
        return (
          <ScreenField
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect={false}
            autoFocus={wantsKeyboard}
            end={
              <Button
                disabled={tidyCode(typedCode) == ''}
                entrance="none"
                label={words.apply}
                words={{ loading: words.checking }}
                status={pickButtonStatus(isChecking)}
                style={looks.apply}
                onPress={checkCode}
              />
            }
            label={label ?? words.couponCode}
            problem={problem ?? error}
            returnKeyType="done"
            spellCheck={false}
            submitBehavior="submit"
            value={typedCode}
            onChangeText={handleType}
            onSubmitEditing={checkCode}
          />
        )

      case 'ticket':
        return showTicket()
    }
  }

  function showTicket() {
    if (coupon == null) {
      return null
    }

    return (
      <CouponTicket
        code={coupon.code}
        description={coupon.description}
        problem={error}
        removeLabel={words.removeCode(coupon.code)}
        savings={writeSavings(coupon.savings)}
        onRemove={removeCoupon}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={[looks.whole, style]}>
      <CrossFade name={view}>{showView()}</CrossFade>
      <Announcement words={spokenWords} />
      <Announcement words={ticketProblem} />
    </Entrance>
  )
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

function pickCoupon(
  value: Coupon | null | undefined,
  storedCoupon: Coupon | null,
): Coupon | null {
  if (value === undefined) {
    return storedCoupon
  }

  return value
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

function AddLine({ label, onPress }: AddLineProps) {
  const looks = useLooks(describeLooks)

  function pickLineLook({ pressed }: PressableStateCallbackType) {
    return [looks.add, pressed && looks.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLineLook}
      onPress={onPress}
    >
      <Icon color="mutedForeground" height={18} name="tag" width={18} />
      <Text style={looks.addWords}>{label}</Text>
      <Icon color="mutedForeground" height={16} name="plus" width={16} />
    </Pressable>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    apply: {
      marginEnd: 8,
    },
    add: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    pressed: {
      backgroundColor: design.accent,
    },
    addWords: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
