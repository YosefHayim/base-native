import copy from '@/copy/whats-new-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { whatsNewScreenPlayground } from '@/docs/playgrounds/whats-new-screen'
import { describeWords } from '@/docs/screen-words'
import { WhatsNewScreenExamples } from '@/pages/whats-new-screen-examples'
import { WhatsNewScreenShowcase } from '@/pages/whats-new-screen-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/whats-new-screen',
    copy.description,
  )
}

export default function WhatsNewScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={whatsNewScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('WhatsNewWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WhatsNewScreenShowcase />}
      title={copy.title}
    >
      <WhatsNewScreenExamples />
    </ComponentPage>
  )
}
