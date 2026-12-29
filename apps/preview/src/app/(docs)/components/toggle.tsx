import copy from '@/copy/toggle.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { togglePlayground } from '@/docs/playgrounds/toggle'
import { TogglePreview } from '@/pages/toggle-preview'
import { ToggleShowcase } from '@/pages/toggle-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/toggle',
    copy.description,
  )
}

export default function TogglePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={togglePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ToggleShowcase />}
      title={copy.title}
    >
      <TogglePreview />
    </ComponentPage>
  )
}
