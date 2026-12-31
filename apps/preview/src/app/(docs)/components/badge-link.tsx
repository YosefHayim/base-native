// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/badge-link.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { badgeLinkPlayground } from '@/docs/playgrounds/words-and-labels/badge-link'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BadgeLinkExamples } from '@/examples/words-and-labels/badge-link-examples'
import { BadgeLinkShowcase } from '@/examples/words-and-labels/badge-link-showcase'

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
