import copy from '@/copy/moving-background.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { movingBackgroundPlayground } from '@/docs/playgrounds/moving-background'
import { MovingBackgroundExamples } from '@/pages/moving-background-examples'
import { MovingBackgroundShowcase } from '@/pages/moving-background-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/moving-background',
    copy.description,
  )
}

export default function MovingBackgroundPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={movingBackgroundPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MovingBackgroundShowcase />}
      title={copy.title}
    >
      <MovingBackgroundExamples />
    </ComponentPage>
  )
}
