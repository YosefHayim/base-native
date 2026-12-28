import copy from '@/copy/voice-note.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { VoiceNotePage } from '@/pages/voice-note-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Voice note',
    '/components/voice-note',
    copy.description,
  )
}

export default function VoiceNoteRoute() {
  return <VoiceNotePage />
}
