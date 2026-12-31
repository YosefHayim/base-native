import { StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

import copy from '@/copy/design-editor.json'
import { CodeBox } from '@/docs/component-page/code-box'

import { writeDesignCode } from './code'
import { EveryWord } from './every-word'
import type { DesignSettings } from './settings'

export function CodeView({ settings }: { settings: DesignSettings }) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.code}>
      <Text style={styles.line}>{copy.codeLine}</Text>
      <CodeBox sample={writeDesignCode(settings)} />
      {listCodeNotes(settings).map(function showNote(note) {
        return (
          <Text key={note} style={styles.line}>
            {note}
          </Text>
        )
      })}
      <EveryWord />
    </View>
  )
}

function listCodeNotes({ font, people, language, vibration }: DesignSettings) {
  const notes: string[] = []

  if (font != 'phone') {
    notes.push(copy.fontLine)
  }

  if (people != 'soft') {
    notes.push(copy.peopleLine.replaceAll('{look}', people))
  }

  if (language != 'english') {
    notes.push(copy.languageLine)
  }

  if (vibration == 'on') {
    notes.push(copy.vibrationLine)
  }

  return [...notes, copy.staticLine]
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    code: {
      gap: 12,
      paddingHorizontal: 8,
      paddingBottom: 24,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
