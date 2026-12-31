// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/button.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { buttonPlayground } from '@/docs/playgrounds/buttons/button'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ButtonExamples } from '@/examples/buttons/button-examples'
import { ButtonShowcase } from '@/examples/buttons/button-showcase'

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
      askedQuestions={copy.askedQuestions}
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
