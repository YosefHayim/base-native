import { design } from 'base-native/design'
import { VoiceNote, type VoiceNoteTrim } from 'base-native/voice-note'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/voice-note.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface ChatNoteProps {
  label: string
  seconds: number
  isYours: boolean
}

interface SentNote {
  id: number
  seconds: number
}

const TICK_MILLISECONDS = 100
const RECEIVED_SECONDS = 14

export function VoiceNoteShowcase() {
  const [isRecording, setIsRecording] = useState(false)
  const [ticks, setTicks] = useState(0)
  const [sentNotes, setSentNotes] = useState<SentNote[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [position, setPosition] = useState(0)

  const heard = copy.showcaseLevels
  const seconds = (ticks * TICK_MILLISECONDS) / 1000
  const levels = Array.from(Array(ticks).keys(), function hearTick(tick) {
    return heard[tick % heard.length] ?? 0
  })

  useEffect(
    function listenWhileRecording() {
      if (isRecording == false) {
        return
      }

      const listening = setInterval(function hearMore() {
        setTicks(function addTick(before) {
          return before + 1
        })
      }, TICK_MILLISECONDS)

      return function stopListening() {
        clearInterval(listening)
      }
    },
    [isRecording],
  )

  useEffect(
    function moveWhilePlaying() {
      if (isPlaying == false) {
        return
      }

      const playing = setTimeout(function playOn() {
        const next = position + TICK_MILLISECONDS / 1000

        if (next >= seconds) {
          setIsPlaying(false)
          setPosition(0)
          return
        }

        setPosition(next)
      }, TICK_MILLISECONDS)

      return function pausePlaying() {
        clearTimeout(playing)
      }
    },
    [isPlaying, position, seconds],
  )

  function startListening() {
    setTicks(0)
    setPosition(0)
    setIsRecording(true)
  }

  function stopListening() {
    setIsRecording(false)
  }

  function addSentNote(trim: VoiceNoteTrim) {
    const sent = { id: sentNotes.length, seconds: trim.end - trim.start }

    setSentNotes([...sentNotes, sent])
  }

  return (
    <ShowcaseSheet>
      <View>
        <Text style={looks.name}>{copy.showcaseTitle}</Text>
        <Text style={looks.day}>{copy.showcaseDay}</Text>
      </View>

      <View style={looks.chat}>
        <View style={looks.message}>
          <Text style={looks.words}>{copy.showcaseQuestion}</Text>
        </View>

        <ChatNote
          isYours={false}
          label={copy.showcaseReceived}
          seconds={RECEIVED_SECONDS}
        />

        {sentNotes.slice(-2).map(function showSentNote(sent) {
          return (
            <ChatNote
              isYours={true}
              key={sent.id}
              label={copy.showcaseYours}
              seconds={sent.seconds}
            />
          )
        })}
      </View>

      <VoiceNote
        levels={levels}
        onCancel={stopListening}
        onPlayingChange={setIsPlaying}
        onSeek={setPosition}
        onSend={addSentNote}
        onStart={startListening}
        onStop={stopListening}
        playing={isPlaying}
        position={position}
        seconds={seconds}
      />
    </ShowcaseSheet>
  )
}

function ChatNote({ label, seconds, isYours }: ChatNoteProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [position, setPosition] = useState(0)

  useEffect(
    function moveWhilePlaying() {
      if (isPlaying == false) {
        return
      }

      const playing = setTimeout(function playOn() {
        const next = position + TICK_MILLISECONDS / 1000

        if (next >= seconds) {
          setIsPlaying(false)
          setPosition(0)
          return
        }

        setPosition(next)
      }, TICK_MILLISECONDS)

      return function pausePlaying() {
        clearTimeout(playing)
      }
    },
    [isPlaying, position, seconds],
  )

  return (
    <View
      accessibilityLabel={label}
      role="group"
      style={[looks.note, isYours && looks.yours]}
    >
      <VoiceNote
        layout="note"
        levels={copy.showcaseLevels}
        onPlayingChange={setIsPlaying}
        onSeek={setPosition}
        playing={isPlaying}
        position={position}
        seconds={seconds}
      />
    </View>
  )
}

const looks = StyleSheet.create({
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
})
