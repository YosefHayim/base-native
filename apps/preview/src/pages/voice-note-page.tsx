import copy from '@/copy/voice-note.json'
import { ComponentPage } from '@/docs/component-page'
import { voiceNotePlayground } from '@/docs/playgrounds/voice-note'
import { VoiceNotePreview } from '@/pages/voice-note-preview'
import { VoiceNoteShowcase } from '@/pages/voice-note-showcase'

export function VoiceNotePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={voiceNotePlayground}
      previewPath="/preview/voice-note"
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
