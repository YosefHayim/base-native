import placeCopy from '@/copy/my-place.json'
import copy from '@/copy/sun-path.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sunPathPlayground } from '@/docs/playgrounds/sun-path'
import { SunPathExamples } from '@/pages/sun-path-examples'
import { SunPathShowcase } from '@/pages/sun-path-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/sun-path',
    copy.description,
  )
}

export default function SunPathPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sunPathPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
        installStep: placeCopy.phoneStep,
      }}
      showcase={<SunPathShowcase />}
      title={copy.title}
    >
      <SunPathExamples />
    </ComponentPage>
  )
}
