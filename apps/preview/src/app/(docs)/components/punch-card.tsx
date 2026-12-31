// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/punch-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { punchCardPlayground } from '@/docs/playgrounds/play/punch-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PunchCardExamples } from '@/examples/play/punch-card-examples'
import { PunchCardShowcase } from '@/examples/play/punch-card-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/punch-card',
    copy.description,
  )
}

export default function PunchCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={punchCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PunchCardShowcase />}
      title={copy.title}
    >
      <PunchCardExamples />
    </ComponentPage>
  )
}
