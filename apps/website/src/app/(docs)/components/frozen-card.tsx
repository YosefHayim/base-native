// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FrozenCardExamples } from '@/components/play/frozen-card/examples'
import { frozenCardPlayground } from '@/components/play/frozen-card/playground'
import { FrozenCardShowcase } from '@/components/play/frozen-card/showcase'
import copy from '@/components/play/frozen-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/frozen-card',
    copy.description,
  )
}

export default function FrozenCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={frozenCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FrozenCardShowcase />}
      title={copy.title}
    >
      <FrozenCardExamples />
    </ComponentPage>
  )
}
