import { type ReactNode, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import {
  TextEditor,
  TextEditorReading,
  TextEditorSurface,
  TextEditorToolbar,
} from 'touchmade/text-editors'

import copy from '@/copy/text-editors.json'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { docsColors } from '@/docs/theme/docs-colors'

import { pickExamplePicture } from './text-editors-examples'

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
        onPickImage={pickExamplePicture}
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
    <View style={styles.sheet}>
      <CrossFade name={view}>
        <View style={styles.sheetContent}>{children}</View>
      </CrossFade>
    </View>
  )
}

function Heading({ title, line }: HeadingProps) {
  return (
    <View style={styles.heading}>
      <ShowcaseTitle>{title}</ShowcaseTitle>
      <Text style={styles.line}>{line}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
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
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
