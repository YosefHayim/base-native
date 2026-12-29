import words from '@/copy/waiting-list.json'
import { writeTabTitle } from '@/docs/shell/page-metadata'
import { PageTitle } from '@/docs/shell/page-title'
import { WaitingListScreen } from '@/pages/site/waiting-list-screen'

// Only the link in an email leads here. Without a main address the page stays
// out of the sitemap, and the build keeps it out of search.
export function generateMetadata() {
  return {
    title: writeTabTitle(words.title),
    description: words.description,
  }
}

export default function WaitingListRoute() {
  return (
    <>
      <PageTitle title={words.title} />
      <WaitingListScreen />
    </>
  )
}
