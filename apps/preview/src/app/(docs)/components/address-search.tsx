import copy from '@/copy/address-search.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { addressSearchPlayground } from '@/docs/playgrounds/maps-and-places/address-search'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AddressSearchExamples } from '@/examples/maps-and-places/address-search-examples'
import { AddressSearchShowcase } from '@/examples/maps-and-places/address-search-showcase'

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
