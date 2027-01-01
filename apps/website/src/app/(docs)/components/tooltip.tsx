// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TooltipExamples } from '@/components/overlays/tooltip/examples'
import { tooltipPlayground } from '@/components/overlays/tooltip/playground'
import { TooltipShowcase } from '@/components/overlays/tooltip/showcase'
import copy from '@/components/overlays/tooltip/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tooltip',
    copy.description,
  )
}

export default function TooltipPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tooltipPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TooltipShowcase />}
      title={copy.title}
    >
      <TooltipExamples />
    </ComponentPage>
  )
}
