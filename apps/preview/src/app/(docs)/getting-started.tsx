import copy from '@/copy/getting-started.json'
import { writeTabTitle } from '@/docs/page-metadata'
import { GettingStartedScreen } from '@/pages/getting-started-screen'

export function generateMetadata() {
  return {
    title: writeTabTitle(copy.title),
    description: copy.description,
  }
}

export default function GettingStartedRoute() {
  return <GettingStartedScreen />
}
