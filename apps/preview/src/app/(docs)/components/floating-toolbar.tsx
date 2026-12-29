import copy from '@/copy/floating-toolbar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { floatingToolbarPlayground } from '@/docs/playgrounds/floating-toolbar'
import { FloatingToolbarPreview } from '@/pages/floating-toolbar-preview'
import { FloatingToolbarShowcase } from '@/pages/floating-toolbar-showcase'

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
      <FloatingToolbarPreview />
    </ComponentPage>
  )
}
