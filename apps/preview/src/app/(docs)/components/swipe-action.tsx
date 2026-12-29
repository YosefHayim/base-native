import copy from '@/copy/swipe-action.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { swipeActionPlayground } from '@/docs/playgrounds/swipe-action'
import { SwipeActionExamples } from '@/pages/swipe-action-examples'
import { SwipeActionShowcase } from '@/pages/swipe-action-showcase'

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
