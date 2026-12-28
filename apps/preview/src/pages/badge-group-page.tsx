import copy from '@/copy/badge-group.json'
import { ComponentPage } from '@/docs/component-page'
import { badgeGroupPlayground } from '@/docs/playgrounds/badge-group'
import { BadgeGroupPreview } from '@/pages/badge-group-preview'
import { BadgeGroupShowcase } from '@/pages/badge-group-showcase'

export function BadgeGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={badgeGroupPlayground}
      previewPath="/preview/badge-group"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BadgeGroupShowcase />}
      title={copy.title}
    >
      <BadgeGroupPreview />
    </ComponentPage>
  )
}
