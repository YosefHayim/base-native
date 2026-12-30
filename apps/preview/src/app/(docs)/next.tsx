import copy from '@/copy/home.json'
import { PageTitle } from '@/docs/shell/page-title'
import { NextPage } from '@/next-page/next-page'

// A front page that is still being decided: nothing links to it, search engines
// leave it out, and without a canonical address it isn't in the sitemap.
export function generateMetadata() {
  return { robots: { index: false } }
}

export default function NextRoute() {
  return (
    <>
      <PageTitle title={copy.title} />
      <NextPage />
    </>
  )
}
