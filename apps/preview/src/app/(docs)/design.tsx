import copy from '@/copy/design-editor.json'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { DesignScreen } from '@/pages/site/design-screen'

export function generateMetadata() {
  return writePageMetadata({
    title: copy.searchTitle,
    description: copy.description,
    path: '/design',
  })
}

export default function DesignRoute() {
  return <DesignScreen />
}
