// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ToggleGroupExamples } from '@/components/choices/toggle-group/examples'
import { toggleGroupPlayground } from '@/components/choices/toggle-group/playground'
import { ToggleGroupShowcase } from '@/components/choices/toggle-group/showcase'
import copy from '@/components/choices/toggle-group/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/toggle-group',
    copy.description,
  )
}

export default function ToggleGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={toggleGroupPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ToggleGroupShowcase />}
      title={copy.title}
    >
      <ToggleGroupExamples />
    </ComponentPage>
  )
}
