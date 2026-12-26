import copy from '@/copy/home.json'
import { writeWithComponentCount } from '@/docs/catalogue'
import { writeTabTitle } from '@/docs/page-metadata'
import { PageTitle } from '@/docs/page-title'
import { HomeScreen } from '@/pages/home-screen'

export function generateMetadata() {
  return {
    title: writeTabTitle(copy.title),
    description: writeWithComponentCount(copy.introduction),
  }
}

export default function HomeRoute() {
  return (
    <>
      <PageTitle title={copy.title} />
      <HomeScreen />
    </>
  )
}
