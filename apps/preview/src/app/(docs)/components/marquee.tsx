// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/marquee.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { marqueePlayground } from '@/docs/playgrounds/motion/marquee'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MarqueeExamples } from '@/examples/motion/marquee-examples'
import { MarqueeShowcase } from '@/examples/motion/marquee-showcase'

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
