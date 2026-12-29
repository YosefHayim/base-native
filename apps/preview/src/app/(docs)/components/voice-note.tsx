import copy from '@/copy/voice-note.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { voiceNotePlayground } from '@/docs/playgrounds/voice-note'
import { VoiceNotePreview } from '@/pages/voice-note-preview'
import { VoiceNoteShowcase } from '@/pages/voice-note-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/voice-note',
    copy.description,
  )
}

export default function VoiceNotePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={voiceNotePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<VoiceNoteShowcase />}
      title={copy.title}
    >
      <VoiceNotePreview />
    </ComponentPage>
  )
}
