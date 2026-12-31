// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/voice-orb.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { voiceOrbPlayground } from '@/docs/playgrounds/ai/voice-orb'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { VoiceOrbExamples } from '@/examples/ai/voice-orb-examples'
import { VoiceOrbShowcase } from '@/examples/ai/voice-orb-showcase'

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
