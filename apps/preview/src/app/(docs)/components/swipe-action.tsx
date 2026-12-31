// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/swipe-action.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { swipeActionPlayground } from '@/docs/playgrounds/lists-and-tables/swipe-action'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SwipeActionExamples } from '@/examples/lists-and-tables/swipe-action-examples'
import { SwipeActionShowcase } from '@/examples/lists-and-tables/swipe-action-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/swipe-action',
    copy.description,
  )
}

export default function SwipeActionPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={swipeActionPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SwipeActionShowcase />}
      title={copy.title}
    >
      <SwipeActionExamples />
    </ComponentPage>
  )
}
