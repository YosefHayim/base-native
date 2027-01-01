// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SwipeActionExamples } from '@/components/lists-and-tables/swipe-action/examples'
import { swipeActionPlayground } from '@/components/lists-and-tables/swipe-action/playground'
import { SwipeActionShowcase } from '@/components/lists-and-tables/swipe-action/showcase'
import copy from '@/components/lists-and-tables/swipe-action/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
