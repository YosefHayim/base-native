// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/flag.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { flagPlayground } from '@/docs/playgrounds/icons/flag'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FlagExamples } from '@/examples/icons/flag-examples'
import { FlagShowcase } from '@/examples/icons/flag-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/flag', copy.description)
}

export default function FlagPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flagPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlagShowcase />}
      title={copy.title}
    >
      <FlagExamples />
    </ComponentPage>
  )
}
