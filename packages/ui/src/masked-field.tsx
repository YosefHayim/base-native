import { useLayoutEffect, useState } from 'react'

import type { EntrancePreset } from './entrance'
import { type FieldKind, TextField } from './text-field'

export type MaskKind = 'phone' | 'date' | 'card'

interface MaskedFieldProps {
  label: string
  placeholder: string
  maskKind: MaskKind
  digits: string
  onType: (digits: string) => void
  entrance?: EntrancePreset
}

export function MaskedField({
  label,
  placeholder,
  maskKind,
  digits,
  onType,
  entrance = 'rise',
}: MaskedFieldProps) {
  const masked = fillMask(maskKind, digits)
  const [draft, setDraft] = useState<string | null>(null)
  const fieldKind = pickFieldKind(maskKind)

  // Put the mask back before paint when a key does not change the digits.
  useLayoutEffect(
    function clearRejectedDraft() {
      const isDraftOpen = draft != null

      if (isDraftOpen) {
        setDraft(null)
      }
    },
    [draft],
  )

  function pickShown() {
    const isDraftOpen = draft != null

    if (isDraftOpen) {
      return draft
    }

    return masked
  }

  const shown = pickShown()

  function handleType(typed: string) {
    const nextShown = fillMask(maskKind, typed)
    const nextDigits = keepDigits(nextShown)
    const isSameDigits = nextDigits == digits

    if (isSameDigits) {
      const isAlreadyMasked = typed == masked

      if (isAlreadyMasked) {
        return
      }

      setDraft(typed)
      return
    }

    setDraft(null)
    onType(nextDigits)
  }

  return (
    <TextField
      entrance={entrance}
      fieldKind={fieldKind}
      label={label}
      placeholder={placeholder}
      typedText={shown}
      onType={handleType}
    />
  )
}

// "#" is one digit. The other marks appear as those digits are typed.
const DIGIT_SLOT = '#'
const GROUP_SPACE = ' '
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
    const isDigitSlot = slot == DIGIT_SLOT

    if (isDigitSlot) {
      digitCount = digitCount + 1
    }
  }

  return digitCount
}

function clipDigits(digits: string, digitCapacity: number) {
  const isOverCapacity = digits.length > digitCapacity

  if (isOverCapacity) {
    return digits.slice(0, digitCapacity)
  }

  return digits
}

function placeDigits(maskShape: string, digits: string) {
  const isEmpty = digits.length == 0

  if (isEmpty) {
    return ''
  }

  let placed = ''
  let digitIndex = 0

  for (const slot of maskShape) {
    const isDigitSlot = slot == DIGIT_SLOT

    if (isDigitSlot) {
      const isPastDigits = digitIndex >= digits.length

      if (isPastDigits) {
        return placed
      }

      placed = placed + digits.charAt(digitIndex)
      digitIndex = digitIndex + 1
      continue
    }

    const hasAnotherDigit = digitIndex < digits.length

    if (hasAnotherDigit) {
      placed = placed + slot
      continue
    }

    // A space waits until the next digit is typed.
    const isGroupSpace = slot == GROUP_SPACE

    if (isGroupSpace) {
      return placed
    }

    placed = placed + slot
  }

  return placed
}
