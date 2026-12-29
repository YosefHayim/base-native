import copy from '@/copy/button.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { buttonPlayground } from '@/docs/playgrounds/button'
import { ButtonExamples } from '@/pages/button-examples'
import { ButtonShowcase } from '@/pages/button-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/button',
    copy.description,
  )
}

export default function ButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={buttonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ButtonShowcase />}
      title={copy.title}
    >
      <ButtonExamples />
    </ComponentPage>
  )
}
