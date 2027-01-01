import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { VoiceNote, type VoiceNoteTrim } from 'touchmade/voice-note'

import copy from '@/copy/voice-note.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { tracks } from '@/sound/tracks'
import { useSoundPart } from '@/sound/use-sound-part'

interface ChatNoteProps {
  label: string
  part: VoiceNoteTrim
  isYours: boolean
}

interface SentNote {
  id: number
  part: VoiceNoteTrim
}

const { whistledNote } = tracks
const wholeNote = { start: 0, end: whistledNote.seconds }
// The levels of a track were measured this often.
const LEVELS_IN_A_SECOND = 8

export function VoiceNoteShowcase() {
  const [isRecording, setIsRecording] = useState(false)
  const [heardLevels, setHeardLevels] = useState(0)
  const [trim, setTrim] = useState(wholeNote)
  const [sentNotes, setSentNotes] = useState<SentNote[]>([])

  const seconds = Math.min(
    heardLevels / LEVELS_IN_A_SECOND,
    whistledNote.seconds,
  )
  const sound = useSoundPart({
    track: whistledNote,
    start: trim.start,
    end: Math.min(trim.end, seconds),
  })

  // This recorder hears the whistled tune, and never asks for a microphone.
  useEffect(
    function listenWhileRecording() {
      if (isRecording == false) {
        return
      }

      const listening = setInterval(function hearMore() {
        setHeardLevels(function hearOneLevel(before) {
          return Math.min(before + 1, whistledNote.levels.length)
        })
      }, 1000 / LEVELS_IN_A_SECOND)

      return function stopListening() {
        clearInterval(listening)
      }
    },
    [isRecording],
  )

  function startListening() {
    sound.setIsPlaying(false)
    sound.setPosition(0)
    setTrim(wholeNote)
    setHeardLevels(0)
    setIsRecording(true)
  }

  function stopListening() {
    setIsRecording(false)
  }

  function addSentNote(part: VoiceNoteTrim) {
    sound.setIsPlaying(false)
    setSentNotes([...sentNotes, { id: sentNotes.length, part }])
  }

  return (
    <ShowcaseSheet>
      <View>
        <Text style={styles.name}>{copy.showcaseTitle}</Text>
        <Text style={styles.day}>{copy.showcaseDay}</Text>
      </View>

      <View style={styles.chat}>
        <View style={styles.message}>
          <Text style={styles.words}>{copy.showcaseQuestion}</Text>
        </View>

        <ChatNote
          isYours={false}
          label={copy.showcaseReceived}
          part={wholeNote}
        />

        {sentNotes.slice(-2).map(function showSentNote(sent) {
          return (
            <ChatNote
              isYours={true}
              key={sent.id}
              label={copy.showcaseYours}
              part={sent.part}
            />
          )
        })}
      </View>

      <View style={styles.recorder}>
        <VoiceNote
          levels={whistledNote.levels.slice(0, heardLevels)}
          onCancel={stopListening}
          onPlayingChange={sound.setIsPlaying}
          onSeek={sound.setPosition}
          onSend={addSentNote}
          onStart={startListening}
          onStop={stopListening}
          onTrimChange={setTrim}
          playing={sound.isPlaying}
          position={sound.position}
          seconds={seconds}
        />
        <Text style={styles.day}>{copy.showcaseRecorderNote}</Text>
      </View>
    </ShowcaseSheet>
  )
}

function ChatNote({ label, part, isYours }: ChatNoteProps) {
  const { start, end } = part
  const sound = useSoundPart({ track: whistledNote, start, end })
  const levels = whistledNote.levels.slice(
    Math.floor(start * LEVELS_IN_A_SECOND),
    Math.ceil(end * LEVELS_IN_A_SECOND),
  )

  function seekInPart(place: number) {
    sound.setPosition(start + place)
  }

  return (
    <View
      accessibilityLabel={label}
      role="group"
      style={[styles.note, isYours && styles.yours]}
    >
      <VoiceNote
        layout="note"
        levels={levels}
        onPlayingChange={sound.setIsPlaying}
        onSeek={seekInPart}
        playing={sound.isPlaying}
        position={sound.position - start}
        seconds={end - start}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  name: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  day: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  chat: {
    gap: 10,
  },
  message: {
    maxWidth: '85%',
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: design.secondary,
  },
  words: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 21,
  },
  note: {
    width: '90%',
    alignSelf: 'flex-start',
  },
  yours: {
    alignSelf: 'flex-end',
  },
  recorder: {
    gap: 10,
  },
})
