// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { UtilityButtonsExamples } from '@/components/buttons/utility-buttons/examples'
import { utilityButtonsPlayground } from '@/components/buttons/utility-buttons/playground'
import { UtilityButtonsShowcase } from '@/components/buttons/utility-buttons/showcase'
import copy from '@/components/buttons/utility-buttons/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/utility-buttons',
    copy.description,
  )
}

export default function UtilityButtonsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={utilityButtonsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<UtilityButtonsShowcase />}
      title={copy.title}
    >
      <UtilityButtonsExamples />
    </ComponentPage>
  )
}
