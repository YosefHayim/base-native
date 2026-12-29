import copy from '@/copy/whats-new-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { whatsNewScreenPlayground } from '@/docs/playgrounds/screens/whats-new-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { WhatsNewScreenExamples } from '@/examples/screens/whats-new-screen-examples'
import { WhatsNewScreenShowcase } from '@/examples/screens/whats-new-screen-showcase'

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
