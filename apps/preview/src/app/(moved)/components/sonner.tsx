import { Redirect } from 'expo-router'

import { writeControlMetadata } from '@/docs/page-metadata'

export function generateMetadata() {
  return writeControlMetadata('Toast')
}

export default function SonnerRoute() {
  return <Redirect href="/components/toast" />
}
