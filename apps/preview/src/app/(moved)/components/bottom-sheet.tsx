import { Redirect } from 'expo-router'

import { writeControlMetadata } from '@/docs/page-metadata'

export function generateMetadata() {
  return writeControlMetadata('Sheet')
}

export default function BottomSheetRoute() {
  return <Redirect href="/components/sheet" />
}
