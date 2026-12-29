import copy from '@/copy/voice-orb.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { voiceOrbPlayground } from '@/docs/playgrounds/voice-orb'
import { VoiceOrbExamples } from '@/pages/voice-orb-examples'
import { VoiceOrbShowcase } from '@/pages/voice-orb-showcase'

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
