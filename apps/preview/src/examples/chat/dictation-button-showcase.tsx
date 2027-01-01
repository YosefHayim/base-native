import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ChatInput } from 'touchmade/chat-input'
import { design } from 'touchmade/design'
import { DictationButton } from 'touchmade/dictation-button'
import { Entrance } from 'touchmade/entrance'

import copy from '@/copy/dictation-button.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { usePlayedVoice } from './dictation-button-voice'

export function DictationButtonShowcase() {
  const [text, setText] = useState(copy.showcaseTyped)
  const [savedNote, setSavedNote] = useState<string | null>(null)
  const voice = usePlayedVoice(copy.showcaseWords)

  function saveNote(note: string) {
    voice.changeListening(false)
    setSavedNote(note)
    setText('')
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.hint}>{copy.showcaseHint}</Text>
      </View>

      <View style={styles.notes}>
        <Note text={copy.showcaseFirstNote} time={copy.showcaseFirstTime} />

        {savedNote != null && (
          <Entrance key={savedNote} preset="rise">
            <Note text={savedNote} time={copy.showcaseNextTime} />
          </Entrance>
        )}
      </View>

      <ChatInput
        actions={
          <DictationButton
            entrance="none"
            heardWords={voice.heardWords}
            hidesWhileTyping
            label={copy.label}
            level={voice.level}
            listening={voice.isListening}
            onChangeText={setText}
            onListeningChange={voice.changeListening}
            words={{ stopDictating: copy.stopLabel }}
            text={text}
          />
        }
        entrance="none"
        onChangeText={setText}
        onSend={saveNote}
        value={text}
      />
    </ShowcaseSheet>
  )
}

interface NoteProps {
  text: string
  time: string
}

function Note({ text, time }: NoteProps) {
  return (
    <View style={styles.note}>
      <Text style={styles.time}>{time}</Text>
      <Text style={styles.noteText}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  notes: {
    minHeight: 132,
    gap: 14,
  },
  note: {
    flexDirection: 'row',
    gap: 12,
  },
  time: {
    minWidth: 38,
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    lineHeight: 21,
  },
  noteText: {
    flex: 1,
    color: design.foreground,
    fontSize: 14,
    lineHeight: 21,
  },
})
