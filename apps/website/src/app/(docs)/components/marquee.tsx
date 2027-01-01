// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MarqueeExamples } from '@/components/motion/marquee/examples'
import { marqueePlayground } from '@/components/motion/marquee/playground'
import { MarqueeShowcase } from '@/components/motion/marquee/showcase'
import copy from '@/components/motion/marquee/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
