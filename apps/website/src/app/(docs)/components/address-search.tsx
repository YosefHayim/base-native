import { AddressSearchExamples } from '@/components/maps-and-places/address-search/examples'
import { addressSearchPlayground } from '@/components/maps-and-places/address-search/playground'
import { AddressSearchShowcase } from '@/components/maps-and-places/address-search/showcase'
import copy from '@/components/maps-and-places/address-search/words.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/address-search',
    copy.description,
  )
}

export default function AddressSearchPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={addressSearchPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
        installStep: placeCopy.phoneStep,
      }}
      showcase={<AddressSearchShowcase />}
      title={copy.title}
    >
      <AddressSearchExamples />
    </ComponentPage>
  )
}
