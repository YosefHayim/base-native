// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BadgeExamples } from '@/components/words-and-labels/badge/examples'
import { badgePlayground } from '@/components/words-and-labels/badge/playground'
import { BadgeShowcase } from '@/components/words-and-labels/badge/showcase'
import copy from '@/components/words-and-labels/badge/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
