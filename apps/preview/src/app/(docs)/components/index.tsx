import { writeWithComponentCount } from '@/docs/catalogue/catalogue'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import en from '@/en.json'
import { ComponentsScreen } from '@/pages/site/components-screen'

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
