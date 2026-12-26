import { Button } from 'base-native/button'
import {
  TextEditor,
  TextEditorSurface,
  TextEditorToolbar,
} from 'base-native/text-editors'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/text-editors.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function TextEditorsShowcase() {
  const [note, setNote] = useState(copy.showcaseNote)
  const [postedNote, setPostedNote] = useState('')

  function handlePostPress() {
    setPostedNote(note)
  }

  const trimmedNote = note.trim()
  const isPosted = note == postedNote
  const postLabel = pickPostLabel(isPosted)

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <TextEditor
        entrance="none"
        labels={copy.labels}
        onChangeText={setNote}
        placeholder={copy.showcasePlaceholder}
        value={note}
      >
        <TextEditorToolbar />
        <TextEditorSurface />
      </TextEditor>

      <Button
        entrance="none"
        isDisabled={trimmedNote == '' || isPosted}
        label={postLabel}
        onPress={handlePostPress}
      />
    </ShowcaseSheet>
  )
}

function pickPostLabel(isPosted: boolean) {
  if (isPosted) {
    return copy.showcasePosted
  }

  return copy.showcasePost
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
})
