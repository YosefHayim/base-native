import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { KeyboardForm, type KeyboardFormBar } from 'touchmade/keyboard-form'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/keyboard-form.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function KeyboardFormExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.barNote} title={copy.barTitle}>
        <ExampleCase api={copy.typingApi} name={copy.typingName} span="half">
          <ShortForm bar="while-typing" />
        </ExampleCase>
        <ExampleCase api={copy.lockedApi} name={copy.lockedName} span="half">
          <ShortForm bar="while-typing" isCityLocked={true} />
        </ExampleCase>
        <ExampleCase api={copy.noneApi} name={copy.noneName} span="half">
          <ShortForm bar="none" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

interface ShortFormProps {
  bar: KeyboardFormBar
  isCityLocked?: boolean
}

function ShortForm({ bar, isCityLocked = false }: ShortFormProps) {
  const [street, setStreet] = useState(copy.streetValue)
  const [city, setCity] = useState(copy.cityValue)
  const [doorCode, setDoorCode] = useState('')

  return (
    <View style={styles.screen}>
      <KeyboardForm bar={bar}>
        <TextField
          label={copy.streetLabel}
          placeholder={copy.streetPlaceholder}
          value={street}
          onChangeText={setStreet}
        />
        <TextField
          disabled={isCityLocked}
          label={copy.cityLabel}
          placeholder={copy.cityPlaceholder}
          value={city}
          onChangeText={setCity}
        />
        <TextField
          label={copy.doorLabel}
          placeholder={copy.doorPlaceholder}
          value={doorCode}
          onChangeText={setDoorCode}
        />
      </KeyboardForm>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: 240,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 14,
    backgroundColor: design.background,
  },
})
