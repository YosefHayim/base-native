import copy from '@/copy/badge-group.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { badgeGroupPlayground } from '@/docs/playgrounds/badge-group'
import { BadgeGroupPreview } from '@/pages/badge-group-preview'
import { BadgeGroupShowcase } from '@/pages/badge-group-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/badge-group',
    copy.description,
  )
}

export default function BadgeGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={badgeGroupPlayground}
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
