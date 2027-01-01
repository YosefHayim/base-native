import { WhatsNewScreenExamples } from '@/components/screens/whats-new-screen/examples'
import { whatsNewScreenPlayground } from '@/components/screens/whats-new-screen/playground'
import { WhatsNewScreenShowcase } from '@/components/screens/whats-new-screen/showcase'
import copy from '@/components/screens/whats-new-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
