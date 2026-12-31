// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/icon.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { iconPlayground } from '@/docs/playgrounds/icons/icon'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { IconExamples } from '@/examples/icons/icon-examples'
import { IconShowcase } from '@/examples/icons/icon-showcase'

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
