// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/popover.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { popoverPlayground } from '@/docs/playgrounds/overlays/popover'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PopoverExamples } from '@/examples/overlays/popover-examples'
import { PopoverShowcase } from '@/examples/overlays/popover-showcase'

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
