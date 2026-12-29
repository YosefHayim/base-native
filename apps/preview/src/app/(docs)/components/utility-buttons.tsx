import copy from '@/copy/utility-buttons.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { utilityButtonsPlayground } from '@/docs/playgrounds/utility-buttons'
import { UtilityButtonsExamples } from '@/pages/utility-buttons-examples'
import { UtilityButtonsShowcase } from '@/pages/utility-buttons-showcase'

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
