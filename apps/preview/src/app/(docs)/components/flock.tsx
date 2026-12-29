import copy from '@/copy/flock.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { flockPlayground } from '@/docs/playgrounds/flock'
import { FlockExamples } from '@/pages/flock-examples'
import { FlockShowcase } from '@/pages/flock-showcase'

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
