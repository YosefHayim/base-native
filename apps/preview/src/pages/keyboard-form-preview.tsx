import { design } from 'base-native/design'
import { KeyboardForm, type KeyboardFormBar } from 'base-native/keyboard-form'
import { TextField } from 'base-native/text-field'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/keyboard-form.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function KeyboardFormPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.barNote} title={copy.barTitle}>
        <SampleCase api={copy.typingApi} name={copy.typingName} span="half">
          <ShortForm bar="while-typing" />
        </SampleCase>
        <SampleCase api={copy.lockedApi} name={copy.lockedName} span="half">
          <ShortForm bar="while-typing" isCityLocked={true} />
        </SampleCase>
        <SampleCase api={copy.noneApi} name={copy.noneName} span="half">
          <ShortForm bar="none" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
    <View style={looks.screen}>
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

const looks = StyleSheet.create({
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
