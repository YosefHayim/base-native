import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { fillMask, MaskedField } from 'touchmade/masked-field'

import copy from '@/copy/masked-field.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
        <ShowcaseTitle>{copy.showcaseDone}</ShowcaseTitle>
        <Text style={styles.line}>{shownPhone}</Text>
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
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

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

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
