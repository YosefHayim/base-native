import copy from '@/copy/toggle-group.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { toggleGroupPlayground } from '@/docs/playgrounds/toggle-group'
import { ToggleGroupExamples } from '@/pages/toggle-group-examples'
import { ToggleGroupShowcase } from '@/pages/toggle-group-showcase'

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
