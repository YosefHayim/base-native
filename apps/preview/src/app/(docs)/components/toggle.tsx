// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/toggle.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { togglePlayground } from '@/docs/playgrounds/choices/toggle'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ToggleExamples } from '@/examples/choices/toggle-examples'
import { ToggleShowcase } from '@/examples/choices/toggle-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/toggle',
    copy.description,
  )
}

export default function TogglePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={togglePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ToggleShowcase />}
      title={copy.title}
    >
      <ToggleExamples />
    </ComponentPage>
  )
}
