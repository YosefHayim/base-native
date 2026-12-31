// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/badge.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { badgePlayground } from '@/docs/playgrounds/words-and-labels/badge'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BadgeExamples } from '@/examples/words-and-labels/badge-examples'
import { BadgeShowcase } from '@/examples/words-and-labels/badge-showcase'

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
