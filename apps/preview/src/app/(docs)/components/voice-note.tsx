import { writeControlMetadata } from '@/docs/page-metadata'
import { VoiceNotePage } from '@/pages/voice-note-page'

export function generateMetadata() {
  return writeControlMetadata('Voice note', '/components/voice-note')
}

export default function VoiceNoteRoute() {
  return <VoiceNotePage />
}
