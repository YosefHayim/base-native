import copy from '@/copy/button-group.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { buttonGroupPlayground } from '@/docs/playgrounds/button-group'
import { ButtonGroupExamples } from '@/pages/button-group-examples'
import { ButtonGroupShowcase } from '@/pages/button-group-showcase'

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
