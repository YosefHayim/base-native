// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/utility-buttons.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { utilityButtonsPlayground } from '@/docs/playgrounds/buttons/utility-buttons'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { UtilityButtonsExamples } from '@/examples/buttons/utility-buttons-examples'
import { UtilityButtonsShowcase } from '@/examples/buttons/utility-buttons-showcase'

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
