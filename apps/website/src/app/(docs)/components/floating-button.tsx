// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FloatingButtonExamples } from '@/components/buttons/floating-button/examples'
import { floatingButtonPlayground } from '@/components/buttons/floating-button/playground'
import { FloatingButtonShowcase } from '@/components/buttons/floating-button/showcase'
import copy from '@/components/buttons/floating-button/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/floating-button',
    copy.description,
  )
}

export default function FloatingButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={floatingButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FloatingButtonShowcase />}
      title={copy.title}
    >
      <FloatingButtonExamples />
    </ComponentPage>
  )
}
