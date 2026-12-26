import { Button } from 'base-native/button'
import { fillMask, MaskedField } from 'base-native/masked-field'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/masked-field.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const DATE_DIGITS = 8
const PHONE_DIGITS = 10

export function MaskedFieldShowcase() {
  const [birthDate, setBirthDate] = useState(copy.showcaseDate)
  const [phone, setPhone] = useState(copy.showcasePhone)
  const [isCheckedIn, setIsCheckedIn] = useState(false)
  const isComplete =
    birthDate.length == DATE_DIGITS && phone.length == PHONE_DIGITS
  const shownPhone = fillMask('phone', phone)

  function handleCheckIn() {
    setIsCheckedIn(true)
  }

  function handleUndo() {
    setIsCheckedIn(false)
  }

  if (isCheckedIn) {
    return (
      <ShowcaseSheet>
        <Text style={looks.title}>{copy.showcaseDone}</Text>
        <Text style={looks.line}>{shownPhone}</Text>
        <Button
          entrance="none"
          label={copy.showcaseUndo}
          variant="outline"
          onPress={handleUndo}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <MaskedField
        digits={birthDate}
        entrance="none"
        label={copy.showcaseDateLabel}
        maskKind="date"
        placeholder={copy.datePlaceholder}
        onType={setBirthDate}
      />

      <MaskedField
        digits={phone}
        entrance="none"
        label={copy.showcasePhoneLabel}
        maskKind="phone"
        placeholder={copy.phonePlaceholder}
        onType={setPhone}
      />

      <Button
        entrance="none"
        isDisabled={isComplete == false}
        label={copy.showcaseCheckIn}
        onPress={handleCheckIn}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
