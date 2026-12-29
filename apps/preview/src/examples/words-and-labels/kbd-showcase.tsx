import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Kbd, KbdGroup } from 'touchmade/kbd'

import copy from '@/copy/kbd.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface Shortcut {
  name: string
  letter: string
}

export function KbdShowcase() {
  const [activeNames, setActiveNames] = useState(['Bold'])

  function toggleStyle(name: string) {
    if (activeNames.includes(name)) {
      const otherNames = activeNames.filter(function isOther(activeName) {
        return activeName != name
      })

      setActiveNames(otherNames)
      return
    }

    setActiveNames([...activeNames, name])
  }

  function showShortcut(shortcut: Shortcut) {
    const isActive = activeNames.includes(shortcut.name)

    return (
      <Pressable
        key={shortcut.name}
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        onPress={function pressShortcut() {
          toggleStyle(shortcut.name)
        }}
        style={[looks.shortcut, isActive && looks.activeShortcut]}
      >
        <Text style={looks.name}>{shortcut.name}</Text>
        <KbdGroup>
          <Kbd entrance="none">{copy.showcaseModifier}</Kbd>
          <Kbd entrance="none">{shortcut.letter}</Kbd>
        </KbdGroup>
      </Pressable>
    )
  }

  return (
    <ShowcaseSheet>
      <Text
        style={[
          looks.sentence,
          activeNames.includes('Bold') && looks.bold,
          activeNames.includes('Italic') && looks.italic,
          activeNames.includes('Underline') && looks.underline,
        ]}
      >
        {copy.showcaseSentence}
      </Text>

      <View style={looks.shortcuts}>
        {copy.showcaseShortcuts.map(showShortcut)}
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  sentence: {
    color: design.foreground,
    fontSize: 18,
    lineHeight: 27,
  },
  bold: {
    fontWeight: '700',
  },
  italic: {
    fontStyle: 'italic',
  },
  underline: {
    textDecorationLine: 'underline',
  },
  shortcuts: {
    gap: 2,
  },
  shortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  activeShortcut: {
    backgroundColor: design.secondary,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
  },
})
