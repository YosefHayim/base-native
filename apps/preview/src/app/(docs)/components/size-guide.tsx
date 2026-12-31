// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/size-guide.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sizeGuidePlayground } from '@/docs/playgrounds/shop/size-guide'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SizeGuideExamples } from '@/examples/shop/size-guide-examples'
import { SizeGuideShowcase } from '@/examples/shop/size-guide-showcase'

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
