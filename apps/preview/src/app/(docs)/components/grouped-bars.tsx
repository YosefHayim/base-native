import copy from '@/copy/grouped-bars.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { groupedBarsPlayground } from '@/docs/playgrounds/grouped-bars'
import { GroupedBarsExamples } from '@/pages/grouped-bars-examples'
import { GroupedBarsShowcase } from '@/pages/grouped-bars-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/grouped-bars',
    copy.description,
  )
}

export default function GroupedBarsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={groupedBarsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GroupedBarsShowcase />}
      title={copy.title}
    >
      <GroupedBarsExamples />
    </ComponentPage>
  )
}
