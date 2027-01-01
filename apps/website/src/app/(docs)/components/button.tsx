// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ButtonExamples } from '@/components/buttons/button/examples'
import { buttonPlayground } from '@/components/buttons/button/playground'
import { ButtonShowcase } from '@/components/buttons/button/showcase'
import copy from '@/components/buttons/button/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
