// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/dot-globe.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { dotGlobePlayground } from '@/docs/playgrounds/maps-and-places/dot-globe'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DotGlobeExamples } from '@/examples/maps-and-places/dot-globe-examples'
import { DotGlobeShowcase } from '@/examples/maps-and-places/dot-globe-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/dot-globe',
    copy.description,
  )
}

export default function DotGlobePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dotGlobePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DotGlobeShowcase />}
      title={copy.title}
    >
      <DotGlobeExamples />
    </ComponentPage>
  )
}
