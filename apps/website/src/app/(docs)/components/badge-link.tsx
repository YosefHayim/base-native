// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BadgeLinkExamples } from '@/components/words-and-labels/badge-link/examples'
import { badgeLinkPlayground } from '@/components/words-and-labels/badge-link/playground'
import { BadgeLinkShowcase } from '@/components/words-and-labels/badge-link/showcase'
import copy from '@/components/words-and-labels/badge-link/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
