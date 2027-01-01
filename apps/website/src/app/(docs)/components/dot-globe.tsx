// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DotGlobeExamples } from '@/components/maps-and-places/dot-globe/examples'
import { dotGlobePlayground } from '@/components/maps-and-places/dot-globe/playground'
import { DotGlobeShowcase } from '@/components/maps-and-places/dot-globe/showcase'
import copy from '@/components/maps-and-places/dot-globe/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
