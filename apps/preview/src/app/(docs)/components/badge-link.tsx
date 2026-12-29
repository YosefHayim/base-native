import copy from '@/copy/badge-link.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { badgeLinkPlayground } from '@/docs/playgrounds/badge-link'
import { BadgeLinkExamples } from '@/pages/badge-link-examples'
import { BadgeLinkShowcase } from '@/pages/badge-link-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/badge-link',
    copy.description,
  )
}

export default function BadgeLinkPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={badgeLinkPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BadgeLinkShowcase />}
      title={copy.title}
    >
      <BadgeLinkExamples />
    </ComponentPage>
  )
}
