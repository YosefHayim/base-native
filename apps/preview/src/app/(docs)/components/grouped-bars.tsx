// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/grouped-bars.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { groupedBarsPlayground } from '@/docs/playgrounds/charts/grouped-bars'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { GroupedBarsExamples } from '@/examples/charts/grouped-bars-examples'
import { GroupedBarsShowcase } from '@/examples/charts/grouped-bars-showcase'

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
