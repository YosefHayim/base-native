import { SunPathExamples } from '@/components/maps-and-places/sun-path/examples'
import { sunPathPlayground } from '@/components/maps-and-places/sun-path/playground'
import { SunPathShowcase } from '@/components/maps-and-places/sun-path/showcase'
import copy from '@/components/maps-and-places/sun-path/words.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
