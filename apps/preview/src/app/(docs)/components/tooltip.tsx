// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/tooltip.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tooltipPlayground } from '@/docs/playgrounds/overlays/tooltip'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TooltipExamples } from '@/examples/overlays/tooltip-examples'
import { TooltipShowcase } from '@/examples/overlays/tooltip-showcase'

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
