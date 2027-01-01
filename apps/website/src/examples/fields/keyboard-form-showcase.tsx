import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { FieldError } from 'touchmade/field'
import { KeyboardForm } from 'touchmade/keyboard-form'
import { PhoneField } from 'touchmade/phone-field'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/keyboard-form.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { useWidthOfScreen } from '@/docs/window/width-of-screen'

const POSTCODE_LENGTH = 8
const WIDEST_PHONE = 640

export function KeyboardFormShowcase() {
  const [name, setName] = useState(copy.nameValue)
  const [mobileNumber, setMobileNumber] = useState(copy.phoneValue)
  const [street, setStreet] = useState(copy.streetValue)
  const [postcode, setPostcode] = useState(copy.postcodeValue)
  const [city, setCity] = useState(copy.cityValue)
  const [doorCode, setDoorCode] = useState('')

  const [isTyping, setIsTyping] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  const isPostcodeShort = postcode.length < POSTCODE_LENGTH

  function startTyping() {
    setIsTyping(true)
    setIsSaved(false)
  }

  function stopTyping() {
    setIsTyping(false)
  }

  function save() {
    setIsSaved(true)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.screen} onBlur={stopTyping} onFocus={startTyping}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>

        <KeyboardForm
          bar="while-typing"
          contentStyle={styles.fields}
          entrance="none"
        >
          <TextField
            entrance="none"
            label={copy.nameLabel}
            placeholder={copy.namePlaceholder}
            value={name}
            onChangeText={setName}
          />
          <PhoneField
            defaultCountry="PT"
            entrance="none"
            label={copy.phoneLabel}
            value={mobileNumber}
            onValueChange={setMobileNumber}
          />
          <TextField
            entrance="none"
            label={copy.streetLabel}
            placeholder={copy.streetPlaceholder}
            value={street}
            onChangeText={setStreet}
          />
          <View style={styles.fieldWithError}>
            <TextField
              entrance="none"
              invalid={isPostcodeShort}
              label={copy.postcodeLabel}
              placeholder={copy.postcodePlaceholder}
              value={postcode}
              onChangeText={setPostcode}
            />
            {isPostcodeShort && <FieldError>{copy.postcodeError}</FieldError>}
          </View>
          <TextField
            entrance="none"
            label={copy.cityLabel}
            placeholder={copy.cityPlaceholder}
            value={city}
            onChangeText={setCity}
          />
          <TextField
            entrance="none"
            label={copy.doorLabel}
            placeholder={copy.doorPlaceholder}
            value={doorCode}
            onChangeText={setDoorCode}
          />
          <Button
            disabled={isPostcodeShort}
            entrance="none"
            label={pickSaveLabel(isSaved)}
            onPress={save}
          />
        </KeyboardForm>

        <DrawnKeyboard isShown={isTyping} />
      </View>
    </ShowcaseSheet>
  )
}

function pickSaveLabel(isSaved: boolean) {
  if (isSaved) {
    return copy.showcaseSaved
  }

  return copy.showcaseSave
}

// A computer has no keyboard on the screen, so the page draws one.
function DrawnKeyboard({ isShown }: { isShown: boolean }) {
  const screenWidth = useWidthOfScreen()

  if (isShown == false || screenWidth < WIDEST_PHONE) {
    return null
  }

  return (
    <View aria-hidden pointerEvents="none" style={styles.keyboard}>
      {copy.keyRows.map(function showKeyRow(keys) {
        return <KeyRow key={keys} keys={keys} />
      })}
    </View>
  )
}

function KeyRow({ keys }: { keys: string }) {
  return (
    <View dir="ltr" style={styles.keyRow}>
      {Array.from(keys).map(function showKey(letter) {
        return (
          <View key={letter} style={styles.key}>
            <Text style={styles.letter}>{letter}</Text>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    height: 460,
    margin: -24,
    overflow: 'hidden',
    borderRadius: 23,
  },
  title: {
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderColor: design.border,
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  fields: {
    gap: 18,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  fieldWithError: {
    gap: 6,
  },
  keyboard: {
    gap: 7,
    paddingHorizontal: 4,
    paddingTop: 8,
    paddingBottom: 18,
    backgroundColor: design.secondary,
  },
  keyRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
  },
  key: {
    width: 28,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
    backgroundColor: design.background,
  },
  letter: {
    color: design.foreground,
    fontSize: 17,
  },
})
