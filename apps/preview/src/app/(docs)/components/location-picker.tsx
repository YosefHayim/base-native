import copy from '@/copy/location-picker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { LocationPickerPage } from '@/pages/location-picker-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Location picker',
    '/components/location-picker',
    copy.description,
  )
}

export default function LocationPickerRoute() {
  return <LocationPickerPage />
}
