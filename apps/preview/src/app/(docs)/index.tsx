import copy from '@/copy/home.json'
import { writeTabTitle } from '@/docs/page-metadata'
import { HomeScreen } from '@/pages/home-screen'

export function generateMetadata() {
  return {
    title: writeTabTitle(copy.title),
    description: copy.introduction,
  }
}

export default function HomeRoute() {
  return <HomeScreen />
}
