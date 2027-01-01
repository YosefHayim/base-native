// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ToggleExamples } from '@/components/choices/toggle/examples'
import { togglePlayground } from '@/components/choices/toggle/playground'
import { ToggleShowcase } from '@/components/choices/toggle/showcase'
import copy from '@/components/choices/toggle/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
