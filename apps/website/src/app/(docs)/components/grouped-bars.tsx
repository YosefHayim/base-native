// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { GroupedBarsExamples } from '@/components/charts/grouped-bars/examples'
import { groupedBarsPlayground } from '@/components/charts/grouped-bars/playground'
import { GroupedBarsShowcase } from '@/components/charts/grouped-bars/showcase'
import copy from '@/components/charts/grouped-bars/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
