// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/floating-button.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { floatingButtonPlayground } from '@/docs/playgrounds/buttons/floating-button'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FloatingButtonExamples } from '@/examples/buttons/floating-button-examples'
import { FloatingButtonShowcase } from '@/examples/buttons/floating-button-showcase'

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
