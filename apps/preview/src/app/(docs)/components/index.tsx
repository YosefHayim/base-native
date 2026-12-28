import { writeWithComponentCount } from '@/docs/catalogue'
import { writePageMetadata } from '@/docs/page-metadata'
import en from '@/en.json'
import { ComponentsScreen } from '@/pages/components-screen'

export function generateMetadata() {
  return writePageMetadata({
    title: writeWithComponentCount(en.componentsSearchTitle),
    description: writeWithComponentCount(en.componentsBody),
    path: '/components',
  })
}

export default function ComponentsRoute() {
  return <ComponentsScreen />
}
