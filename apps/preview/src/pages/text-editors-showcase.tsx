import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import {
  TextEditor,
  TextEditorReading,
  TextEditorSurface,
  TextEditorToolbar,
} from 'base-native/text-editors'
import { type ReactNode, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/text-editors.json'
import { docsColors } from '@/docs/docs-colors'

import { pickSamplePicture } from './text-editors-preview'

interface HeadingProps {
  title: string
  line: string
}

interface NoteSheetProps {
  children: ReactNode
  view: 'writing' | 'posted'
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
      <NoteSheet view="posted">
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
      </NoteSheet>
    )
  }

  return (
    <NoteSheet view="writing">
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
    </NoteSheet>
  )
}

function NoteSheet({ children, view }: NoteSheetProps) {
  return (
    <View style={looks.sheet}>
      <CrossFade name={view}>
        <View style={looks.sheetContent}>{children}</View>
      </CrossFade>
    </View>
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
  // Wide enough for all ten buttons to stay on one line.
  sheet: {
    width: '100%',
    maxWidth: 500,
    padding: 16,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  sheetContent: {
    gap: 20,
  },
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
