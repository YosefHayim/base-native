// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/frozen-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { frozenCardPlayground } from '@/docs/playgrounds/play/frozen-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FrozenCardExamples } from '@/examples/play/frozen-card-examples'
import { FrozenCardShowcase } from '@/examples/play/frozen-card-showcase'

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
