import copy from '@/copy/voice-note.json'
import { ComponentPage } from '@/docs/component-page'
import { VoiceNotePreview } from '@/pages/voice-note-preview'
import { VoiceNoteShowcase } from '@/pages/voice-note-showcase'

export function VoiceNotePage() {
  return (
    <ComponentPage
      description={copy.description}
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
