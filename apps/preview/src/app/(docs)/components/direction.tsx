// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/direction.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { directionPlayground } from '@/docs/playgrounds/design/direction'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DirectionExamples } from '@/examples/design/direction-examples'
import { DirectionShowcase } from '@/examples/design/direction-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/direction',
    copy.description,
  )
}

export default function DirectionPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={directionPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DirectionShowcase />}
      title={copy.title}
    >
      <DirectionExamples />
    </ComponentPage>
  )
}
