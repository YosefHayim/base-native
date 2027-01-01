import copy from '@/copy/first-screen.json'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { FirstScreenGuide } from '@/pages/guides/first-screen'

export function generateMetadata() {
  return writePageMetadata({
    title: copy.searchTitle,
    description: copy.searchDescription,
    path: '/first-screen',
  })
}

export default function FirstScreenRoute() {
  return <FirstScreenGuide />
}
