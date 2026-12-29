import copy from '@/copy/marquee.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { marqueePlayground } from '@/docs/playgrounds/marquee'
import { MarqueeExamples } from '@/pages/marquee-examples'
import { MarqueeShowcase } from '@/pages/marquee-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/marquee',
    copy.description,
  )
}

export default function MarqueePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={marqueePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarqueeShowcase />}
      title={copy.title}
    >
      <MarqueeExamples />
    </ComponentPage>
  )
}
