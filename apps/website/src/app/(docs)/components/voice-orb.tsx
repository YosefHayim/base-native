// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { VoiceOrbExamples } from '@/components/ai/voice-orb/examples'
import { voiceOrbPlayground } from '@/components/ai/voice-orb/playground'
import { VoiceOrbShowcase } from '@/components/ai/voice-orb/showcase'
import copy from '@/components/ai/voice-orb/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/voice-orb',
    copy.description,
  )
}

export default function VoiceOrbPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={voiceOrbPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<VoiceOrbShowcase />}
      title={copy.title}
    >
      <VoiceOrbExamples />
    </ComponentPage>
  )
}
