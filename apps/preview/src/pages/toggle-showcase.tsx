import { design } from 'base-native/design'
import { Toggle } from 'base-native/toggle'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/toggle.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function ToggleShowcase() {
  const [isBold, setIsBold] = useState(true)
  const [isItalic, setIsItalic] = useState(false)

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <Text
        style={[looks.note, isBold && looks.bold, isItalic && looks.italic]}
      >
        {copy.showcaseNote}
      </Text>

      <View style={looks.toolbar}>
        <Toggle
          entrance="none"
          pressed={isBold}
          variant="outline"
          onPressedChange={setIsBold}
        >
          {copy.showcaseBold}
        </Toggle>
        <Toggle
          entrance="none"
          pressed={isItalic}
          variant="outline"
          onPressedChange={setIsItalic}
        >
          {copy.showcaseItalic}
        </Toggle>
      </View>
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
  note: {
    color: design.foreground,
    fontSize: 17,
    lineHeight: 26,
  },
  bold: {
    fontWeight: '700',
  },
  italic: {
    fontStyle: 'italic',
  },
  toolbar: {
    flexDirection: 'row',
    gap: 8,
  },
})
