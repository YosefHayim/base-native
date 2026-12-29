import copy from '@/copy/buy-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { buyBarPlayground } from '@/docs/playgrounds/buy-bar'
import { BuyBarExamples } from '@/pages/buy-bar-examples'
import { BuyBarShowcase } from '@/pages/buy-bar-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/buy-bar',
    copy.description,
  )
}

export default function BuyBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={buyBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BuyBarShowcase />}
      title={copy.title}
    >
      <BuyBarExamples />
    </ComponentPage>
  )
}
