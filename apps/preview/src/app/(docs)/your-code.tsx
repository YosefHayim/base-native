import copy from '@/copy/your-code.json'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { YourCodeGuide } from '@/pages/guides/your-code'

export function generateMetadata() {
  return writePageMetadata({
    title: copy.searchTitle,
    description: copy.searchDescription,
    path: '/your-code',
  })
}

export default function YourCodeRoute() {
  return <YourCodeGuide />
}
