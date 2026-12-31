// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/toggle-group.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { toggleGroupPlayground } from '@/docs/playgrounds/choices/toggle-group'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ToggleGroupExamples } from '@/examples/choices/toggle-group-examples'
import { ToggleGroupShowcase } from '@/examples/choices/toggle-group-showcase'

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
