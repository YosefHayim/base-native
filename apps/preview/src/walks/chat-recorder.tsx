import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Button } from 'touchmade/button'
import { VoiceNote, type VoiceNoteTrim } from 'touchmade/voice-note'

import type { Track } from '@/sound/tracks'
import { useSoundPart } from '@/sound/use-sound-part'

import { AccessNote } from './access-note'
import type { FileFacts, SentFile } from './file-rules'
import { messagesWords, microphoneProblemWords } from './messages-data'
import { cutNote } from './sound-rules'
import { useIsAway } from './use-is-away'
import { type HeardSound, useVoiceRecorder } from './use-voice-recorder'

interface ChatRecorderProps {
  // Whether the finger is still on the button that started it.
  isHeld: boolean
  openSound: (sound: FileFacts, heard: HeardSound) => Promise<SentFile>
  onSend: (note: SentFile) => void
  onClose: () => void
}

const MOST_SECONDS = 180
const nothingYet: Track = { address: '', levels: [], seconds: 0 }

function readTrack({ address, levels = [], seconds = 0 }: SentFile): Track {
  return { address, levels, seconds }
}

// Records, plays it back, and sends it only then.
export function ChatRecorder({
  isHeld,
  openSound,
  onSend,
  onClose,
}: ChatRecorderProps) {
  const [note, setNote] = useState<SentFile | null>(null)
  const [trim, setTrim] = useState<VoiceNoteTrim | null>(null)
  const wholeNote = { start: 0, end: note?.seconds ?? 0 }
  const player = useSoundPart({ track: nothingYet, ...(trim ?? wholeNote) })
  const recorder = useVoiceRecorder(async function openRecorded(sound, heard) {
    const openedNote = await openSound(sound, heard)

    setNote(openedNote)
    player.setTrack(readTrack(openedNote))
  })
  const { status, isOver, stop } = recorder

  let shown: HeardSound = recorder

  if (note != null) {
    shown = { levels: note.levels ?? [], seconds: note.seconds ?? 0 }
  }

  const { levels, seconds } = shown

  // A long note takes a moment to open. Sent before that, it goes out then.
  const [sentPart, setSentPart] = useState<VoiceNoteTrim | null>(null)
  const sendNote = useEffectEvent(function sendNote(
    openedNote: SentFile,
    part: VoiceNoteTrim,
  ) {
    onSend(cutNote(openedNote, part))
    onClose()
  })

  useEffect(
    function sendWhenOpen() {
      if (note != null && sentPart != null) {
        sendNote(note, sentPart)
      }
    },
    [note, sentPart],
  )

  const isAway = useIsAway()
  const wasHeld = useRef(isHeld)
  const stopRecording = useEffectEvent(function stopRecording() {
    // Nothing was said yet, and a late answer of the browser is not used.
    if (status == 'asking') {
      onClose()
      return
    }

    stop()
  })

  useEffect(
    function stopWhenAway() {
      if (isAway) {
        stopRecording()
      }
    },
    [isAway],
  )

  useEffect(
    function stopWhenLetGo() {
      if (wasHeld.current && isHeld == false) {
        stopRecording()
      }

      wasHeld.current = isHeld
    },
    [isHeld],
  )

  if (status == 'asking') {
    return <AskingNote onClose={onClose} />
  }

  if (status != 'ready') {
    const { title, line } = microphoneProblemWords[status]

    return (
      <AccessNote line={line} title={title}>
        <Button
          label={messagesWords.writeInstead}
          size="sm"
          onPress={onClose}
        />
        {status != 'unsupported' && (
          <Button
            label={messagesWords.tryAgain}
            size="sm"
            variant="outline"
            onPress={recorder.tryAgain}
          />
        )}
      </AccessNote>
    )
  }

  let mostSeconds = MOST_SECONDS

  // Let go, or the microphone was pulled out: the note ends here.
  if (isOver) {
    mostSeconds = 0
  }

  return (
    <VoiceNote
      defaultState="recording"
      disabled={sentPart != null}
      levels={levels}
      maxSeconds={mostSeconds}
      playing={player.isPlaying}
      position={player.position}
      seconds={seconds}
      onCancel={onClose}
      onDelete={onClose}
      onPlayingChange={function playOrPause(isPlaying) {
        // It is still being opened.
        if (note != null) {
          player.setIsPlaying(isPlaying)
        }
      }}
      onSeek={player.setPosition}
      onSend={setSentPart}
      onStop={stop}
      onTrimChange={setTrim}
    />
  )
}

interface AskingNoteProps {
  onClose: () => void
}

const SOON_MILLISECONDS = 500

// Most browsers answer at once, because they were asked before.
function AskingNote({ onClose }: AskingNoteProps) {
  const [isSlow, setIsSlow] = useState(false)

  useEffect(function waitForAnswer() {
    const waiting = setTimeout(function explain() {
      setIsSlow(true)
    }, SOON_MILLISECONDS)

    return function stopWaiting() {
      clearTimeout(waiting)
    }
  }, [])

  if (isSlow == false) {
    return <VoiceNote disabled={true} holdHint=" " levels={[]} seconds={0} />
  }

  return (
    <AccessNote
      line={messagesWords.allowMicrophoneLine}
      title={messagesWords.allowMicrophone}
    >
      <Button
        label={messagesWords.writeInstead}
        size="sm"
        variant="outline"
        onPress={onClose}
      />
    </AccessNote>
  )
}
