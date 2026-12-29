import copy from '@/copy/floating-button.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { floatingButtonPlayground } from '@/docs/playgrounds/floating-button'
import { FloatingButtonExamples } from '@/pages/floating-button-examples'
import { FloatingButtonShowcase } from '@/pages/floating-button-showcase'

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
