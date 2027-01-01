// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FlockExamples } from '@/components/ai/flock/examples'
import { flockPlayground } from '@/components/ai/flock/playground'
import { FlockShowcase } from '@/components/ai/flock/showcase'
import copy from '@/components/ai/flock/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
