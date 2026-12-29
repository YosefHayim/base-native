import copy from '@/copy/popover.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { popoverPlayground } from '@/docs/playgrounds/popover'
import { PopoverExamples } from '@/pages/popover-examples'
import { PopoverShowcase } from '@/pages/popover-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/popover',
    copy.description,
  )
}

export default function PopoverPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={popoverPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PopoverShowcase />}
      title={copy.title}
    >
      <PopoverExamples />
    </ComponentPage>
  )
}
