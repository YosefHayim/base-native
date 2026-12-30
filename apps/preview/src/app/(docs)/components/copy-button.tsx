// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/copy-button.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { copyButtonPlayground } from '@/docs/playgrounds/buttons/copy-button'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CopyButtonExamples } from '@/examples/buttons/copy-button-examples'
import { CopyButtonShowcase } from '@/examples/buttons/copy-button-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/copy-button',
    copy.description,
  )
}

export default function CopyButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={copyButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CopyButtonShowcase />}
      title={copy.title}
    >
      <CopyButtonExamples />
    </ComponentPage>
  )
}
