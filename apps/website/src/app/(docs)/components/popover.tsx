// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PopoverExamples } from '@/components/overlays/popover/examples'
import { popoverPlayground } from '@/components/overlays/popover/playground'
import { PopoverShowcase } from '@/components/overlays/popover/showcase'
import copy from '@/components/overlays/popover/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
