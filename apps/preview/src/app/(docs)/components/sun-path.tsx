import placeCopy from '@/copy/my-place.json'
import copy from '@/copy/sun-path.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sunPathPlayground } from '@/docs/playgrounds/maps-and-places/sun-path'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SunPathExamples } from '@/examples/maps-and-places/sun-path-examples'
import { SunPathShowcase } from '@/examples/maps-and-places/sun-path-showcase'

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
