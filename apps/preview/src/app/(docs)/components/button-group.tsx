// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/button-group.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { buttonGroupPlayground } from '@/docs/playgrounds/buttons/button-group'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ButtonGroupExamples } from '@/examples/buttons/button-group-examples'
import { ButtonGroupShowcase } from '@/examples/buttons/button-group-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/button-group',
    copy.description,
  )
}

export default function ButtonGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={buttonGroupPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ButtonGroupShowcase />}
      title={copy.title}
    >
      <ButtonGroupExamples />
    </ComponentPage>
  )
}
