// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/dot.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { dotPlayground } from '@/docs/playgrounds/words-and-labels/dot'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DotExamples } from '@/examples/words-and-labels/dot-examples'
import { DotShowcase } from '@/examples/words-and-labels/dot-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/dot', copy.description)
}

export default function DotPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dotPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DotShowcase />}
      title={copy.title}
    >
      <DotExamples />
    </ComponentPage>
  )
}
