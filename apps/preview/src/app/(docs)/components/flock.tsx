// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/flock.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { flockPlayground } from '@/docs/playgrounds/ai/flock'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FlockExamples } from '@/examples/ai/flock-examples'
import { FlockShowcase } from '@/examples/ai/flock-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/flock', copy.description)
}

export default function FlockPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flockPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlockShowcase />}
      title={copy.title}
    >
      <FlockExamples />
    </ComponentPage>
  )
}
