// How a masked field works. How it looks is in masked-field.tsx.
import { useLayoutEffect, useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import type { EntrancePreset } from '../../motion/entrance/entrance'
import type { FieldKind } from '../text-field/text-field'

export type MaskKind = 'phone' | 'date' | 'card'

export interface MaskedFieldProps {
  label: string
  placeholder: string
  kind: MaskKind
  value: string
  onChangeText: (digits: string) => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// What the field shows and takes, while the app only hears the digits.
export function useMask(
  kind: MaskKind,
  value: string,
  onChangeText: (digits: string) => void,
) {
  const masked = fillMask(kind, value)
  const [draft, setDraft] = useState<string | null>(null)

  // Put the mask back before paint when a key does not change the digits.
  useLayoutEffect(
    function clearRejectedDraft() {
      if (draft != null) {
        // A rejected key must reach the field, then leave before paint.
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the same mask would leave that key in the input
        setDraft(null)
      }
    },
    [draft],
  )

  function handleType(typed: string) {
    const nextShown = fillMask(kind, typed)
    const nextDigits = keepDigits(nextShown)

    if (nextDigits == value) {
      if (typed == masked) {
        return
      }

      setDraft(typed)
      return
    }

    setDraft(null)
    onChangeText(nextDigits)
  }

  return {
    shown: draft ?? masked,
    fieldKind: pickFieldKind(kind),
    handleType,
  }
}

// "#" is one digit. The other marks appear as those digits are typed.
const DIGIT_SLOT = '#'
const OPEN_SLOT = '*'
const PHONE_MASK = '(###) ###-####'
const DATE_MASK = '##/##/####'
const CARD_MASK = '#### #### #### ####'

export function fillMask(maskKind: MaskKind, typed: string) {
  const maskShape = pickMaskShape(maskKind)
  const digitCapacity = countDigitSlots(maskShape)
  const digits = clipDigits(keepDigits(typed), digitCapacity)

  return placeDigits(maskShape, digits)
}

function pickMaskShape(maskKind: MaskKind) {
  switch (maskKind) {
    case 'phone':
      return PHONE_MASK

    case 'date':
      return DATE_MASK

    case 'card':
      return CARD_MASK
  }
}

function pickFieldKind(maskKind: MaskKind): FieldKind {
  switch (maskKind) {
    case 'phone':
      return 'telephone'

    case 'date':
      return 'number'

    case 'card':
      return 'number'
  }
}

function keepDigits(typed: string) {
  let digits = ''

  for (const character of typed) {
    const isDigit = character >= '0' && character <= '9'

    if (isDigit) {
      digits = digits + character
    }
  }

  return digits
}

function countDigitSlots(maskShape: string) {
  let digitCount = 0

  for (const slot of maskShape) {
    if (slot == DIGIT_SLOT) {
      digitCount = digitCount + 1
    }
  }

  return digitCount
}

function clipDigits(digits: string, digitCapacity: number) {
  if (digits.length > digitCapacity) {
    return digits.slice(0, digitCapacity)
  }

  return digits
}

function placeDigits(maskShape: string, digits: string) {
  let placed = ''
  let digitIndex = 0

  for (const slot of maskShape) {
    if (slot == DIGIT_SLOT) {
      if (digitIndex >= digits.length) {
        placed = placed + OPEN_SLOT
        continue
      }

      placed = placed + digits.charAt(digitIndex)
      digitIndex = digitIndex + 1
      continue
    }

    placed = placed + slot
  }

  return placed
}
