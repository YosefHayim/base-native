import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { fillMask, MaskedField } from 'base-native/masked-field'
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
      <ShowcaseSheet view="done">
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
    <ShowcaseSheet view="form">
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <MaskedField
        value={birthDate}
        entrance="none"
        label={copy.showcaseDateLabel}
        kind="date"
        placeholder={copy.datePlaceholder}
        onChangeText={setBirthDate}
      />

      <MaskedField
        value={phone}
        entrance="none"
        label={copy.showcasePhoneLabel}
        kind="phone"
        placeholder={copy.phonePlaceholder}
        onChangeText={setPhone}
      />

      <Button
        entrance="none"
        disabled={isComplete == false}
        label={copy.showcaseCheckIn}
        onPress={handleCheckIn}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
