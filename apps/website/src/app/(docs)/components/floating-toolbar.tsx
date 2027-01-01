// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FloatingToolbarExamples } from '@/components/buttons/floating-toolbar/examples'
import { floatingToolbarPlayground } from '@/components/buttons/floating-toolbar/playground'
import { FloatingToolbarShowcase } from '@/components/buttons/floating-toolbar/showcase'
import copy from '@/components/buttons/floating-toolbar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/floating-toolbar',
    copy.description,
  )
}

export default function FloatingToolbarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={floatingToolbarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FloatingToolbarShowcase />}
      title={copy.title}
    >
      <FloatingToolbarExamples />
    </ComponentPage>
  )
}
