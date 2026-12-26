import copy from '@/copy/typewriter.json'
import { ComponentPage } from '@/docs/component-page'
import { TypewriterPreview } from '@/pages/typewriter-preview'
import { TypewriterShowcase } from '@/pages/typewriter-showcase'

export function TypewriterPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/typewriter"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TypewriterShowcase />}
      title={copy.title}
    >
      <TypewriterPreview />
    </ComponentPage>
  )
}
