// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SizeGuideExamples } from '@/components/shop/size-guide/examples'
import { sizeGuidePlayground } from '@/components/shop/size-guide/playground'
import { SizeGuideShowcase } from '@/components/shop/size-guide/showcase'
import copy from '@/components/shop/size-guide/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/size-guide',
    copy.description,
  )
}

export default function SizeGuidePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sizeGuidePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SizeGuideShowcase />}
      title={copy.title}
    >
      <SizeGuideExamples />
    </ComponentPage>
  )
}
