// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { VoiceNoteExamples } from '@/components/chat/voice-note/examples'
import { voiceNotePlayground } from '@/components/chat/voice-note/playground'
import { VoiceNoteShowcase } from '@/components/chat/voice-note/showcase'
import copy from '@/components/chat/voice-note/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
