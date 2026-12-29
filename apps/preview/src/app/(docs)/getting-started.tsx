import copy from '@/copy/getting-started.json'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { GettingStartedScreen } from '@/pages/site/getting-started-screen'

export function generateMetadata() {
  return writePageMetadata({
    title: copy.searchTitle,
    description: copy.searchDescription,
    path: '/getting-started',
  })
}

export default function GettingStartedRoute() {
  return <GettingStartedScreen />
}
