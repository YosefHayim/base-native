import { writeControlMetadata } from '@/docs/page-metadata'
import { AddressSearchPage } from '@/pages/address-search-page'

export function generateMetadata() {
  return writeControlMetadata('Address search')
}

export default function AddressSearchRoute() {
  return <AddressSearchPage />
}
