// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/floating-toolbar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { floatingToolbarPlayground } from '@/docs/playgrounds/buttons/floating-toolbar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FloatingToolbarExamples } from '@/examples/buttons/floating-toolbar-examples'
import { FloatingToolbarShowcase } from '@/examples/buttons/floating-toolbar-showcase'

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
