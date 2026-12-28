import copy from '@/copy/voice-orb.json'
import { ComponentPage } from '@/docs/component-page'
import { voiceOrbPlayground } from '@/docs/playgrounds/voice-orb'
import { VoiceOrbPreview } from '@/pages/voice-orb-preview'
import { VoiceOrbShowcase } from '@/pages/voice-orb-showcase'

export function VoiceOrbPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={voiceOrbPlayground}
      previewPath="/preview/voice-orb"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<VoiceOrbShowcase />}
      title={copy.title}
    >
      <VoiceOrbPreview />
    </ComponentPage>
  )
}
