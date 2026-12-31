// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/voice-note.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { voiceNotePlayground } from '@/docs/playgrounds/chat/voice-note'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { VoiceNoteExamples } from '@/examples/chat/voice-note-examples'
import { VoiceNoteShowcase } from '@/examples/chat/voice-note-showcase'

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
      <VoiceNoteExamples />
    </ComponentPage>
  )
}
