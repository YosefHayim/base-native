// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { IconExamples } from '@/components/icons/icon/examples'
import { iconPlayground } from '@/components/icons/icon/playground'
import { IconShowcase } from '@/components/icons/icon/showcase'
import copy from '@/components/icons/icon/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/icon', copy.description)
}

export default function IconPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={iconPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<IconShowcase />}
      title={copy.title}
    >
      <IconExamples />
    </ComponentPage>
  )
}
