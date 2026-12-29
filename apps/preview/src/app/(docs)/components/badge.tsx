import copy from '@/copy/badge.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { badgePlayground } from '@/docs/playgrounds/badge'
import { BadgeExamples } from '@/pages/badge-examples'
import { BadgeShowcase } from '@/pages/badge-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/badge', copy.description)
}

export default function BadgePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={badgePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BadgeShowcase />}
      title={copy.title}
    >
      <BadgeExamples />
    </ComponentPage>
  )
}
