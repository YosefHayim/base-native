import copy from '@/copy/badge-link.json'
import { ComponentPage } from '@/docs/component-page'
import { badgeLinkPlayground } from '@/docs/playgrounds/badge-link'
import { BadgeLinkPreview } from '@/pages/badge-link-preview'
import { BadgeLinkShowcase } from '@/pages/badge-link-showcase'

export function BadgeLinkPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={badgeLinkPlayground}
      previewPath="/preview/badge-link"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BadgeLinkShowcase />}
      title={copy.title}
    >
      <BadgeLinkPreview />
    </ComponentPage>
  )
}
