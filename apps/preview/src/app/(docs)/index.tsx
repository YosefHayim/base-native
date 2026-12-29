import copy from '@/copy/home.json'
import { writeWithComponentCount } from '@/docs/catalogue/catalogue'
import { HomeStructuredData } from '@/docs/component-page/structured-data'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { PageTitle } from '@/docs/shell/page-title'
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
