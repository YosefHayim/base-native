import copy from '@/copy/whats-new-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { whatsNewScreenPlayground } from '@/docs/playgrounds/whats-new-screen'
import { describeWords } from '@/docs/screen-words'
import { WhatsNewScreenShowcase } from '@/pages/whats-new-screen-showcase'
import { WhatsNewScreenPreview } from './whats-new-screen-preview'

export function WhatsNewScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={whatsNewScreenPlayground}
      previewPath="/preview/whats-new-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('WhatsNewWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WhatsNewScreenShowcase />}
      title={copy.title}
    >
      <WhatsNewScreenPreview />
    </ComponentPage>
  )
}
