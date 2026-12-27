import copy from '@/copy/design-editor.json'
import { writeTabTitle } from '@/docs/page-metadata'
import { DesignScreen } from '@/pages/design-screen'

export function generateMetadata() {
  return {
    title: writeTabTitle(copy.title),
    description: copy.description,
  }
}

export default function DesignRoute() {
  return <DesignScreen />
}
