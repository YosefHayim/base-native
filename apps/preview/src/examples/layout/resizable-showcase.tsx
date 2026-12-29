import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from 'touchmade/resizable'

import copy from '@/copy/resizable.json'
import { docsColors } from '@/docs/theme/docs-colors'

interface Note {
  title: string
  body: string
}

export function ResizableShowcase() {
  const [chosenTitle, setChosenTitle] = useState('Seed order')

  const chosenNote = copy.showcaseNotes.find(function isChosen(note) {
    return note.title == chosenTitle
  })

  function showTitle(note: Note) {
    function chooseNote() {
      setChosenTitle(note.title)
    }

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: note.title == chosenTitle }}
        key={note.title}
        onPress={chooseNote}
        style={pickRowLook(note.title == chosenTitle)}
      >
        <Text numberOfLines={1} style={looks.rowLabel}>
          {note.title}
        </Text>
      </Pressable>
    )
  }

  return (
    <View style={looks.window}>
      <ResizablePanelGroup entrance="none" style={looks.group}>
        <ResizablePanel defaultSize={38} minSize={25}>
          <View style={looks.list}>{copy.showcaseNotes.map(showTitle)}</View>
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={62} minSize={40}>
          <View style={looks.note}>
            <Text style={looks.title}>{chosenNote?.title}</Text>
            <Text style={looks.body}>{chosenNote?.body}</Text>
          </View>
        </ResizablePanel>
      </ResizablePanelGroup>
    </View>
  )
}

function pickRowLook(isChosen: boolean) {
  if (isChosen) {
    return [looks.row, looks.chosenRow]
  }

  return looks.row
}

const looks = StyleSheet.create({
  window: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  group: {
    height: 260,
  },
  list: {
    gap: 4,
    padding: 8,
  },
  row: {
    padding: 10,
    borderRadius: design.radiusMedium,
  },
  chosenRow: {
    backgroundColor: design.secondary,
  },
  rowLabel: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  note: {
    gap: 8,
    padding: 20,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  body: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
})
