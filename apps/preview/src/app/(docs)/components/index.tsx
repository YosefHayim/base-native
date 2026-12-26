import { writeTabTitle } from '@/docs/page-metadata'
import en from '@/en.json'
import { ComponentsScreen } from '@/pages/components-screen'

export function generateMetadata() {
  return {
    title: writeTabTitle(en.componentsTitle),
    description: en.componentsBody,
  }
}

export default function ComponentsRoute() {
  return <ComponentsScreen />
}
