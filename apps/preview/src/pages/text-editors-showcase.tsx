import { Button } from 'base-native/button'
import {
  TextEditor,
  TextEditorReading,
  TextEditorSurface,
  TextEditorToolbar,
} from 'base-native/text-editors'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/text-editors.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

import { pickSamplePicture } from './text-editors-preview'

interface HeadingProps {
  title: string
  line: string
}

export function TextEditorsShowcase() {
  const [note, setNote] = useState(copy.showcaseNote)
  const [isPosted, setIsPosted] = useState(false)

  function postNote() {
    setIsPosted(true)
  }

  function editNote() {
    setIsPosted(false)
  }

  if (isPosted) {
    return (
      <ShowcaseSheet view="posted">
        <Heading
          line={copy.showcasePostedLine}
          title={copy.showcasePostedTitle}
        />
        <TextEditorReading text={note} />
        <Button
          entrance="none"
          label={copy.showcaseEdit}
          variant="outline"
          onPress={editNote}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="writing">
      <Heading line={copy.showcaseLine} title={copy.showcaseTitle} />

      <TextEditor
        entrance="none"
        placeholder={copy.showcasePlaceholder}
        value={note}
        onChangeText={setNote}
        onPickImage={pickSamplePicture}
      >
        <TextEditorToolbar />
        <TextEditorSurface />
      </TextEditor>

      <Button
        disabled={note.trim() == ''}
        entrance="none"
        label={copy.showcasePost}
        onPress={postNote}
      />
    </ShowcaseSheet>
  )
}

function Heading({ title, line }: HeadingProps) {
  return (
    <View style={looks.heading}>
      <Text style={looks.title}>{title}</Text>
      <Text style={looks.line}>{line}</Text>
    </View>
  )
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
