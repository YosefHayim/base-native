import copy from '@/copy/home.json'
import { writeWithComponentCount } from '@/docs/catalogue'
import { writePageMetadata } from '@/docs/page-metadata'
import { PageTitle } from '@/docs/page-title'
import { HomeStructuredData } from '@/docs/structured-data'
import { FrontPage } from '@/front-page/front-page'

export function generateMetadata() {
  return writePageMetadata({
    title: copy.title,
    description: writeWithComponentCount(copy.introduction),
    path: '/',
  })
}

export default function HomeRoute() {
  return (
    <>
      <PageTitle title={copy.title} />
      <HomeStructuredData />
      <FrontPage />
    </>
  )
}
