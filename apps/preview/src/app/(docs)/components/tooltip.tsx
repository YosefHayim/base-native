import copy from '@/copy/tooltip.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tooltipPlayground } from '@/docs/playgrounds/tooltip'
import { TooltipPreview } from '@/pages/tooltip-preview'
import { TooltipShowcase } from '@/pages/tooltip-showcase'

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
      <TooltipPreview />
    </ComponentPage>
  )
}
